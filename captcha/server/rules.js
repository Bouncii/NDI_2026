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

// --- Score hybride : le code ajuste le score du LLM à partir de la télémétrie ---------

export const SCORE_RULES = {
  pastePenaltyChars: 40, // un tour avec > 40 car. collés…
  pastePenalty: -30,
  tabMinSwitches: 2, // hard : ≥ 2 changements d'onglet…
  tabMinHiddenMs: 5000, // …et > 5 s hors onglet au total…
  tabPenalty: -20,
  cpsMax: 15, // un tour à > 15 car/s sans collage…
  cpsMinChars: 20, // (réponses d'au moins 20 car. : en dessous la vitesse n'est pas fiable)
  cpsPenalty: -20,
  humanMinBackspaces: 3, // hard : 0 collage, 0 changement d'onglet, ≥ 3 retours arrière…
  humanMinLlmScore: 35, // …et le LLM n'a pas détecté de recopie (score ≥ 35)…
  humanBonus: 10,
};

const clamp = (n) => Math.round(Math.min(100, Math.max(0, n)));

/**
 * Ajuste le score `humanity` du LLM selon la télémétrie (medium/hard, hors mode avocat).
 * Chaque règle s'applique au plus une fois.
 * @param {object} p
 * @param {number} p.humanity        score brut du LLM
 * @param {string} p.difficulty
 * @param {string} p.mode
 * @param {Array}  p.telemetry       télémétrie assainie (index i = réponse i du suspect)
 * @param {string[]} [p.answers]     textes des réponses du suspect
 * @returns {{ humanity: number, base: number, adjustments: { rule: string, delta: number }[] }}
 */
export function adjustHumanity({ humanity, difficulty, mode, telemetry, answers = [] }) {
  const base = clamp(humanity);
  const adjustments = [];
  if (mode === 'lawyer' || (difficulty !== 'medium' && difficulty !== 'hard')) {
    return { humanity: base, base, adjustments };
  }
  const R = SCORE_RULES;
  const turns = telemetry.map((t, i) => (t ? { ...t, len: answers[i]?.length ?? 0 } : null)).filter(Boolean);
  if (!turns.length) return { humanity: base, base, adjustments };

  const sum = (f) => turns.reduce((s, t) => s + (t[f] ?? 0), 0);
  const hard = difficulty === 'hard';

  if (turns.some((t) => (t.pastedChars ?? 0) > R.pastePenaltyChars)) {
    adjustments.push({ rule: `collage > ${R.pastePenaltyChars} car. sur un tour`, delta: R.pastePenalty });
  }
  if (hard && sum('tabSwitches') >= R.tabMinSwitches && sum('hiddenMs') > R.tabMinHiddenMs) {
    adjustments.push({ rule: `≥ ${R.tabMinSwitches} changements d'onglet et > ${R.tabMinHiddenMs / 1000} s hors onglet`, delta: R.tabPenalty });
  }
  if (turns.some((t) => (t.cps ?? 0) > R.cpsMax && !(t.pastes > 0) && !(t.pastedChars > 0) && t.len >= R.cpsMinChars)) {
    adjustments.push({ rule: `frappe > ${R.cpsMax} car/s sans collage`, delta: R.cpsPenalty });
  }
  if (
    hard &&
    base >= R.humanMinLlmScore &&
    sum('pastes') === 0 &&
    sum('tabSwitches') === 0 &&
    sum('backspaces') >= R.humanMinBackspaces
  ) {
    adjustments.push({ rule: `0 collage, 0 changement d'onglet, ≥ ${R.humanMinBackspaces} retours arrière`, delta: R.humanBonus });
  }

  const final = clamp(base + adjustments.reduce((s, a) => s + a.delta, 0));
  return { humanity: final, base, adjustments };
}
