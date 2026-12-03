/** Règles du jeu. Le serveur fait autorité : le LLM ne décide pas seul de la fin de partie. */

export const MIN_TURNS = 5; // verdict spontané autorisé à partir de ce nombre de réponses
export const MAX_TURNS = 8; // verdict obligatoire à partir de ce nombre de réponses

export const DIFFICULTIES = ['easy', 'medium', 'hard'];
export const MODES = ['human', 'lawyer'];
export const MOODS = ['suspicious', 'amused', 'intrigued', 'neutral'];

export const LIMITS = {
  maxMessages: 40,
  maxTextLength: 500,
};

// Seuils de libellé (humanity en %)
export const HUMAN_THRESHOLD = 65;
export const AI_THRESHOLD = 35;

export function countSuspectTurns(history) {
  return history.filter((m) => m.role === 'suspect').length;
}

/** 'forbidden' | 'allowed' | 'required' */
export function verdictPhase(turn, forceVerdict) {
  if (forceVerdict || turn >= MAX_TURNS) return 'required';
  if (turn >= MIN_TURNS) return 'allowed';
  return 'forbidden';
}

export function labelFor(humanity) {
  if (humanity >= HUMAN_THRESHOLD) return 'HUMAN';
  if (humanity <= AI_THRESHOLD) return 'AI';
  return 'UNSURE';
}
