/**
 * État global de la partie + persistance localStorage.
 * Le backend étant sans état, tout l'historique et la télémétrie vivent ici.
 */

const STORAGE_KEYS = {
  tutorialSeen: 'turing_tutorial_seen_v1',
  hardUnlocked: 'turing_hard_unlocked_v1',
};

function readBool(key) {
  try {
    return window.localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function writeBool(key, value) {
  try {
    window.localStorage.setItem(key, value ? '1' : '0');
  } catch {
    // Stockage indisponible (navigation privée stricte, etc.)
  }
}

export const state = {
  config: {
    mainSiteUrl: '/',
    minTurns: 5,
    maxTurns: 8,
    difficulties: ['easy', 'medium', 'hard'],
  },
  difficulty: 'medium', // 'easy' | 'medium' | 'hard'
  mode: 'human',        // 'human' | 'lawyer'
  phase: 'idle',        // 'idle' | 'playing' | 'thinking' | 'verdict'
  mood: 'neutral',      // 'neutral' | 'suspicious' | 'amused' | 'intrigued'
  turn: 0,
  history: [],          // [{ role: 'inspector' | 'suspect', text: string }]
  telemetry: [],        // [TurnTelemetry | null]
  verdict: null,
  busy: false,
  tutorialSeen: readBool(STORAGE_KEYS.tutorialSeen),
  hardUnlocked: readBool(STORAGE_KEYS.hardUnlocked),
  justUnlockedHard: false,
};

export function markTutorialSeen() {
  state.tutorialSeen = true;
  writeBool(STORAGE_KEYS.tutorialSeen, true);
}

export function unlockHardMode() {
  const wasLocked = !state.hardUnlocked;
  state.hardUnlocked = true;
  writeBool(STORAGE_KEYS.hardUnlocked, true);
  return wasLocked;
}

export function setDifficulty(difficulty) {
  if (!['easy', 'medium', 'hard'].includes(difficulty)) return;
  if (difficulty === 'hard' && !state.hardUnlocked) return;
  state.difficulty = difficulty;
}

export function setConfig(cfg) {
  if (!cfg || typeof cfg !== 'object') return;
  state.config = {
    mainSiteUrl: typeof cfg.mainSiteUrl === 'string' && cfg.mainSiteUrl ? cfg.mainSiteUrl : '/',
    minTurns: Number.isFinite(cfg.minTurns) ? cfg.minTurns : 5,
    maxTurns: Number.isFinite(cfg.maxTurns) ? cfg.maxTurns : 8,
    difficulties: Array.isArray(cfg.difficulties) ? cfg.difficulties : ['easy', 'medium', 'hard'],
  };
}

export function resetSession(openingQuestion) {
  state.mode = 'human';
  state.phase = 'playing';
  state.mood = 'neutral';
  state.turn = 0;
  state.history = [{ role: 'inspector', text: openingQuestion }];
  state.telemetry = [];
  state.verdict = null;
  state.busy = false;
  state.justUnlockedHard = false;
}

export function countSuspectMessages(history = state.history) {
  return history.reduce((acc, msg) => acc + (msg.role === 'suspect' ? 1 : 0), 0);
}
