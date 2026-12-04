/** Validation et normalisation des corps de requête. */
import { ApiError } from './errors.js';
import { DIFFICULTIES, MODES, LIMITS } from './rules.js';
import { sanitizeTelemetry } from './telemetry.js';

const bad = (message) => new ApiError(400, 'BAD_REQUEST', message);

function parseHistory(history) {
  if (!Array.isArray(history) || history.length === 0) {
    throw bad('history doit être un tableau non vide.');
  }
  if (history.length > LIMITS.maxMessages) {
    throw bad(`history ne peut pas dépasser ${LIMITS.maxMessages} messages.`);
  }
  return history.map((m, i) => {
    if (!m || (m.role !== 'inspector' && m.role !== 'suspect')) {
      throw bad(`history[${i}].role doit valoir "inspector" ou "suspect".`);
    }
    if (typeof m.text !== 'string') throw bad(`history[${i}].text doit être une chaîne.`);
    const text = m.text.trim().slice(0, LIMITS.maxTextLength);
    // Un message vide reste valide (le suspect peut se taire), on le rend explicite pour le LLM.
    return { role: m.role, text: text || '[silence]' };
  });
}

export function parseInterrogate(body) {
  if (!body || typeof body !== 'object') throw bad('Corps JSON attendu.');
  const difficulty = body.difficulty ?? 'medium';
  if (!DIFFICULTIES.includes(difficulty)) throw bad(`difficulty ∈ ${DIFFICULTIES.join(', ')}.`);
  const mode = body.mode ?? 'human';
  if (!MODES.includes(mode)) throw bad(`mode ∈ ${MODES.join(', ')}.`);
  const forceVerdict = body.forceVerdict === true;
  const history = parseHistory(body.history);

  const last = history[history.length - 1];
  if (!forceVerdict && last.role !== 'suspect') {
    throw bad('Le dernier message doit venir du suspect (sauf si forceVerdict = true).');
  }
  return { difficulty, mode, forceVerdict, history, telemetry: sanitizeTelemetry(body.telemetry) };
}

export function parseLawyer(body) {
  if (!body || typeof body !== 'object') throw bad('Corps JSON attendu.');
  const history = parseHistory(body.history);
  if (history[history.length - 1].role !== 'inspector') {
    throw bad("Le dernier message doit être une question de l'inspecteur.");
  }
  return { history };
}
