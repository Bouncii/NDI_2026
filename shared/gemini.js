/**
 * Client Gemini partagé (Node ≥ 20, fetch natif, aucune dépendance).
 * À utiliser UNIQUEMENT côté serveur : la clé API ne doit jamais aller dans le navigateur.
 *
 * Gère : clé, timeout, retries avec backoff (503/réseau/JSON invalide), sortie JSON forcée
 * (responseSchema), niveau de réflexion selon la génération du modèle, mode mock.
 * La logique métier (prompts, schémas, routes) reste dans chaque module.
 *
 * Variables d'environnement lues par défaut :
 *   GEMINI_API_KEY  (obligatoire hors mock)
 *   GEMINI_MODEL    (défaut : gemini-3.5-flash-lite)
 *   GEMINI_MOCK=1   (ne contacte pas Gemini, renvoie le résultat de opts.mock())
 */

const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
// gemini-2.5-flash n'est plus ouvert aux nouvelles clés API (404).
export const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const DEFAULT_TIMEOUT_MS = 20_000;
const MAX_ATTEMPTS = 3;

/**
 * Erreur normalisée. `status` = code HTTP conseillé pour répondre au client, `code` = identifiant stable.
 * Codes : CONFIG_ERROR, MOCK_MISSING, LLM_TIMEOUT, LLM_ERROR, LLM_RATE_LIMITED, LLM_BLOCKED, LLM_BAD_JSON.
 */
export class GeminiError extends Error {
  constructor(status, code, message, { retryable = false } = {}) {
    super(message);
    this.name = 'GeminiError';
    this.status = status;
    this.code = code;
    this.retryable = retryable;
  }
}

/**
 * Niveau de réflexion du modèle : 'minimal' (le plus rapide) | 'low' | 'medium' | 'high'.
 * Gemini 2.x attend thinkingBudget (en tokens), Gemini 3+ attend thinkingLevel
 * (thinkingBudget y provoque une erreur 400).
 * Testés avec gemini-3.5-flash-lite : 'minimal' et 'low'.
 */
const BUDGETS = { minimal: 0, low: 1024, medium: 4096, high: 8192 };
function thinkingConfigFor(model, level) {
  return /^gemini-2\./.test(model) ? { thinkingBudget: BUDGETS[level] ?? 0 } : { thinkingLevel: level };
}

/**
 * Appelle Gemini.
 *
 * @param {object}  opts
 * @param {string}  [opts.system]       instruction système (persona, règles)
 * @param {string}  [opts.prompt]       raccourci : un seul message utilisateur (si pas de `contents`)
 * @param {Array}   [opts.contents]     conversation au format Gemini : [{ role: 'user'|'model', parts: [{ text }] }]
 *                                      (doit commencer par 'user' et alterner les rôles)
 * @param {object}  [opts.schema]       responseSchema Gemini → la réponse est un objet JSON parsé.
 *                                      Sans schéma : renvoie le texte brut (sauf si json: true).
 * @param {boolean} [opts.json]         forcer une réponse JSON parsée sans schéma
 * @param {number}  [opts.temperature]  0 à 2 (défaut 0.9)
 * @param {string}  [opts.thinking]     'minimal' | 'low' | 'medium' | 'high' (défaut 'minimal')
 * @param {string}  [opts.model]        surcharge de GEMINI_MODEL
 * @param {string}  [opts.apiKey]       surcharge de GEMINI_API_KEY
 * @param {number}  [opts.timeoutMs]    défaut 20000 par tentative
 * @param {Function}[opts.mock]         () => résultat factice, utilisé si GEMINI_MOCK=1
 * @returns {Promise<object|string>}
 */
export async function callGemini({
  system,
  prompt,
  contents,
  schema,
  json = Boolean(schema),
  temperature = 0.9,
  thinking = 'minimal',
  model = process.env.GEMINI_MODEL || DEFAULT_MODEL,
  apiKey = process.env.GEMINI_API_KEY,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  mock,
} = {}) {
  if (process.env.GEMINI_MOCK === '1') {
    if (typeof mock !== 'function') {
      throw new GeminiError(500, 'MOCK_MISSING', 'GEMINI_MOCK=1 mais aucune fonction `mock` fournie à callGemini.');
    }
    await sleep(600); // latence simulée
    return mock();
  }

  if (!apiKey) throw new GeminiError(500, 'CONFIG_ERROR', 'GEMINI_API_KEY manquante côté serveur.');
  if (!contents) {
    if (typeof prompt !== 'string') throw new TypeError('callGemini : fournir `contents` ou `prompt`.');
    contents = [{ role: 'user', parts: [{ text: prompt }] }];
  }

  const generationConfig = { temperature, thinkingConfig: thinkingConfigFor(model, thinking) };
  if (json) generationConfig.responseMimeType = 'application/json';
  if (schema) generationConfig.responseSchema = schema;

  const body = { contents, generationConfig };
  if (system) body.systemInstruction = { parts: [{ text: system }] };

  let lastError;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    if (attempt > 0) await sleep(600 * attempt); // backoff : 600 ms, 1200 ms
    try {
      const text = await requestOnce(`${BASE}/${model}:generateContent`, apiKey, body, timeoutMs);
      return json ? parseJson(text) : text;
    } catch (err) {
      lastError = err;
      if (!err.retryable) break;
    }
  }
  throw lastError;
}

async function requestOnce(url, apiKey, body, timeoutMs) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw new GeminiError(504, 'LLM_TIMEOUT', 'Gemini a mis trop de temps à répondre.');
    throw new GeminiError(502, 'LLM_ERROR', `Gemini injoignable : ${err.message}`, { retryable: true });
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    console.error(`[gemini] HTTP ${res.status} ${detail.slice(0, 500)}`);
    if (res.status === 429) {
      throw new GeminiError(503, 'LLM_RATE_LIMITED', 'Quota Gemini dépassé, réessayez dans un instant.');
    }
    let reason = '';
    try {
      reason = JSON.parse(detail).error?.message ?? '';
    } catch {
      /* corps non JSON */
    }
    throw new GeminiError(502, 'LLM_ERROR', `Gemini a répondu HTTP ${res.status}${reason ? ` : ${reason.slice(0, 200)}` : '.'}`, {
      retryable: res.status >= 500,
    });
  }

  const data = await res.json();
  const candidate = data.candidates?.[0];
  if (!candidate) {
    throw new GeminiError(502, 'LLM_BLOCKED', `Réponse bloquée (${data.promptFeedback?.blockReason ?? 'inconnu'}).`);
  }
  const text = (candidate.content?.parts ?? [])
    .filter((p) => !p.thought && typeof p.text === 'string')
    .map((p) => p.text)
    .join('');
  if (!text) {
    throw new GeminiError(502, 'LLM_BLOCKED', `Réponse vide (finishReason=${candidate.finishReason ?? '?'}).`);
  }
  return text;
}

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    console.error('[gemini] JSON invalide :', text.slice(0, 300));
    throw new GeminiError(502, 'LLM_BAD_JSON', 'Gemini a renvoyé un JSON invalide.', { retryable: true });
  }
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
