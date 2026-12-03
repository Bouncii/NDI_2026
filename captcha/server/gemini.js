/** Client Gemini minimal (fetch natif) avec sortie JSON forcée. */
import { ApiError } from './errors.js';
import { mockResponse } from './mock.js';

const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const TIMEOUT_MS = 20_000;
const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

/**
 * Niveau de réflexion : 'minimal' pour les questions (latence), 'low' pour le verdict (jugement).
 * Gemini 2.x : thinkingBudget ; Gemini 3+ : thinkingLevel.
 */
const BUDGETS = { minimal: 0, low: 1024 };
function thinkingConfigFor(model, level) {
  return /^gemini-2\./.test(model) ? { thinkingBudget: BUDGETS[level] ?? 0 } : { thinkingLevel: level };
}

/**
 * @param {object} opts
 * @param {string} opts.system        instruction système
 * @param {Array}  opts.contents      contents Gemini (rôles user/model)
 * @param {object} opts.schema        responseSchema (format OpenAPI Gemini)
 * @param {number} [opts.temperature]
 * @param {'minimal'|'low'} [opts.thinking]  niveau de réflexion du modèle
 * @param {string} opts.mockKind      réponse factice à utiliser si GEMINI_MOCK=1
 * @param {object} [opts.mockCtx]
 * @returns {Promise<object>} objet JSON parsé
 */
export async function callGemini({ system, contents, schema, temperature = 0.9, thinking = 'minimal', mockKind, mockCtx = {} }) {
  if (process.env.GEMINI_MOCK === '1') {
    await new Promise((r) => setTimeout(r, 600)); // latence simulée
    return mockResponse(mockKind, mockCtx);
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new ApiError(500, 'CONFIG_ERROR', 'GEMINI_API_KEY manquante côté serveur.');
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;

  const body = {
    systemInstruction: { parts: [{ text: system }] },
    contents,
    generationConfig: {
      temperature,
      responseMimeType: 'application/json',
      responseSchema: schema,
      thinkingConfig: thinkingConfigFor(model, thinking),
    },
  };

  // Jusqu'à 3 tentatives, avec une petite attente croissante (Gemini renvoie parfois 503 en cas de surcharge).
  let lastError;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise((r) => setTimeout(r, 600 * attempt));
    try {
      return await requestOnce(`${BASE}/${model}:generateContent`, key, body);
    } catch (err) {
      lastError = err;
      if (!err.retryable) break;
    }
  }
  throw lastError;
}

async function requestOnce(url, key, body) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw new ApiError(504, 'LLM_TIMEOUT', 'Gemini a mis trop de temps à répondre.');
    throw retryable(new ApiError(502, 'LLM_ERROR', `Gemini injoignable : ${err.message}`));
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    console.error(`[gemini] HTTP ${res.status} ${detail.slice(0, 500)}`);
    if (res.status === 429) throw new ApiError(503, 'LLM_RATE_LIMITED', 'Quota Gemini dépassé, réessayez dans un instant.');
    const err = new ApiError(502, 'LLM_ERROR', `Gemini a répondu HTTP ${res.status}.`);
    throw res.status >= 500 ? retryable(err) : err;
  }

  const data = await res.json();
  const candidate = data.candidates?.[0];
  if (!candidate) {
    throw new ApiError(502, 'LLM_BLOCKED', `Réponse bloquée (${data.promptFeedback?.blockReason ?? 'inconnu'}).`);
  }
  const text = (candidate.content?.parts ?? [])
    .filter((p) => !p.thought && typeof p.text === 'string')
    .map((p) => p.text)
    .join('');
  if (!text) {
    throw new ApiError(502, 'LLM_BLOCKED', `Réponse vide (finishReason=${candidate.finishReason ?? '?'}).`);
  }
  try {
    return JSON.parse(text);
  } catch {
    console.error('[gemini] JSON invalide :', text.slice(0, 300));
    throw retryable(new ApiError(502, 'LLM_BAD_JSON', 'Gemini a renvoyé un JSON invalide.'));
  }
}

function retryable(err) {
  err.retryable = true;
  return err;
}
