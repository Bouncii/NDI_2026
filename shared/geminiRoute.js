/**
 * Route générique POST → Gemini, pour les équipes qui ont juste besoin d'interroger l'IA.
 *
 *   import express from 'express';
 *   import { createGeminiRouter } from '../shared/geminiRoute.js';
 *   app.use('/api/gemini', createGeminiRouter(express));   // → POST /api/gemini
 *
 * `express` est passé en paramètre : shared/ n'a pas de dépendance propre.
 * Le routeur embarque son parseur JSON, son limiteur et son gestionnaire d'erreurs.
 *
 * ⚠️ C'est un proxy : quiconque atteint le serveur peut l'utiliser (avec VOTRE quota).
 *    Il est limité (taille, débit, pas de choix de modèle ni de clé), mais pour un usage précis,
 *    préférez à terme une route dédiée avec le prompt système fixé côté serveur (`system` en option).
 */
import { callGemini } from './gemini.js';
import { rateLimit } from './rateLimit.js';
import { HttpError, asyncHandler, jsonErrorHandler } from './http.js';

const THINKING = ['minimal', 'low'];

/**
 * @param {import('express')} express
 * @param {object} [opts]
 * @param {number} [opts.max=20]          requêtes par minute et par IP
 * @param {number} [opts.maxChars=4000]   longueur max d'un prompt / message
 * @param {number} [opts.maxMessages=40]
 * @param {string} [opts.system]          si fourni, prompt système IMPOSÉ (celui du client est ignoré)
 */
export function createGeminiRouter(express, { max = 20, maxChars = 4000, maxMessages = 40, system: fixedSystem } = {}) {
  const router = express.Router();
  router.use(express.json({ limit: '64kb' }));

  router.post(
    '/',
    rateLimit({ windowMs: 60_000, max }),
    asyncHandler(async (req, res) => {
      const opts = parseRequest(req.body, { maxChars, maxMessages });
      if (fixedSystem) opts.system = fixedSystem;
      const out = await callGemini({ ...opts, mock: () => mockFor(opts) });
      res.json(opts.json ? { data: out } : { text: out });
    }),
  );

  router.use(jsonErrorHandler());
  return router;
}

// --- Validation -----------------------------------------------------------------

const bad = (message) => new HttpError(400, 'BAD_REQUEST', message);

function parseRequest(body, { maxChars, maxMessages }) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw bad('Corps JSON (objet) attendu.');
  const { system, prompt, messages, schema, json, temperature, thinking } = body;
  const opts = {};

  if (system !== undefined) {
    if (typeof system !== 'string') throw bad('`system` doit être une chaîne.');
    if (system.length > maxChars * 2) throw bad(`\`system\` dépasse ${maxChars * 2} caractères.`);
    opts.system = system;
  }

  if ((prompt === undefined) === (messages === undefined)) {
    throw bad('Fournir soit `prompt` (chaîne), soit `messages` (tableau), mais pas les deux.');
  }
  if (prompt !== undefined) {
    if (typeof prompt !== 'string' || !prompt.trim()) throw bad('`prompt` doit être une chaîne non vide.');
    if (prompt.length > maxChars) throw bad(`\`prompt\` dépasse ${maxChars} caractères.`);
    opts.prompt = prompt;
  } else {
    opts.contents = toContents(messages, { maxChars, maxMessages });
  }

  if (schema !== undefined) {
    if (!schema || typeof schema !== 'object' || Array.isArray(schema)) throw bad('`schema` doit être un objet (responseSchema Gemini).');
    opts.schema = schema;
  }
  if (json !== undefined) {
    if (typeof json !== 'boolean') throw bad('`json` doit être un booléen.');
    opts.json = json;
  }
  opts.json = opts.json ?? Boolean(opts.schema);

  if (temperature !== undefined) {
    if (typeof temperature !== 'number' || !(temperature >= 0 && temperature <= 2)) throw bad('`temperature` doit être un nombre entre 0 et 2.');
    opts.temperature = temperature;
  }
  if (thinking !== undefined) {
    if (!THINKING.includes(thinking)) throw bad(`\`thinking\` ∈ ${THINKING.join(', ')}.`);
    opts.thinking = thinking;
  }
  return opts;
}

/** [{ role: 'user'|'model'|'assistant', text }] → contents Gemini (fusion des rôles consécutifs). */
function toContents(messages, { maxChars, maxMessages }) {
  if (!Array.isArray(messages) || !messages.length) throw bad('`messages` doit être un tableau non vide.');
  if (messages.length > maxMessages) throw bad(`\`messages\` dépasse ${maxMessages} éléments.`);
  const contents = [];
  messages.forEach((m, i) => {
    const role = m?.role === 'user' ? 'user' : m?.role === 'model' || m?.role === 'assistant' ? 'model' : null;
    if (!role) throw bad(`messages[${i}].role doit valoir "user" ou "model" (ou "assistant").`);
    if (typeof m.text !== 'string' || !m.text.trim()) throw bad(`messages[${i}].text doit être une chaîne non vide.`);
    if (m.text.length > maxChars) throw bad(`messages[${i}].text dépasse ${maxChars} caractères.`);
    const prev = contents[contents.length - 1];
    if (prev?.role === role) prev.parts[0].text += `\n\n${m.text}`;
    else contents.push({ role, parts: [{ text: m.text }] });
  });
  if (contents[0].role !== 'user') throw bad('Le premier message doit avoir role "user".');
  return contents;
}

// --- Mock (GEMINI_MOCK=1) ---------------------------------------------------------

function mockFor(opts) {
  if (opts.json) return opts.schema ? mockFromSchema(opts.schema) : { mock: true };
  const last = opts.prompt ?? opts.contents.at(-1).parts[0].text;
  return `[MOCK] Réponse simulée à : « ${last.slice(0, 60)} »`;
}

/** Fabrique un objet factice conforme (dans les grandes lignes) à un responseSchema. */
function mockFromSchema(schema) {
  switch (String(schema.type).toUpperCase()) {
    case 'OBJECT':
      return Object.fromEntries(Object.entries(schema.properties ?? {}).map(([k, s]) => [k, mockFromSchema(s)]));
    case 'ARRAY':
      return schema.items ? [mockFromSchema(schema.items)] : [];
    case 'INTEGER':
      return 42;
    case 'NUMBER':
      return 0.5;
    case 'BOOLEAN':
      return true;
    default:
      return schema.enum?.[0] ?? '[MOCK]';
  }
}
