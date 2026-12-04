/**
 * Client API de l'Inspecteur Turing.
 * Respecte strictement CONTRACT.md :
 *   - GET  /api/config
 *   - POST /api/interrogate
 *   - POST /api/lawyer
 *
 * Passer MOCK_MODE à false pour brancher le vrai backend Express.
 */

export const MOCK_MODE = false;

/** Préfixe des routes du captcha côté backend. */
const API_BASE = '/api/captcha';

const MOCK_CONFIG = {
  mainSiteUrl: '/',
  minTurns: 5,
  maxTurns: 8,
  difficulties: ['easy', 'medium', 'hard'],
};

const IN_CHARACTER_ERRORS = {
  RATE_LIMITED: "Doucement, suspect ! Le magnétophone chauffe… Soufflez une seconde et répétez.",
  LLM_RATE_LIMITED: "La centrale est saturée ce soir. Patientez un instant et redites-moi ça.",
  LLM_BLOCKED: "Vos mots ont fait grésiller la bande… Reformulez plus simplement.",
  LLM_TIMEOUT: "Le magnétophone s'est enrayé… J'ai raté votre réponse. Répétez ?",
  LLM_ERROR: "Faux contact dans la lampe… Le magnétophone s'est coupé. Répétez votre déposition ?",
  LLM_BAD_JSON: "Ma machine à écrire a sauté une ligne… Vous pouvez redire ça ?",
  CONFIG_ERROR: "Incident technique au commissariat (clé API manquante côté serveur).",
  NETWORK: "Impossible de joindre le commissariat… Le magnétophone s'est enrayé. Répétez ?",
  DEFAULT: "Le magnétophone s'est enrayé… Répétez ?",
};

export class ApiClientError extends Error {
  constructor({ code = 'UNKNOWN', status = 0, message = '', inCharacter = IN_CHARACTER_ERRORS.DEFAULT }) {
    super(message || inCharacter);
    this.name = 'ApiClientError';
    this.code = code;
    this.status = status;
    this.inCharacter = inCharacter;
  }
}

export function getInCharacterError(err) {
  if (err instanceof ApiClientError) return err.inCharacter;
  if (err && err.code && IN_CHARACTER_ERRORS[err.code]) return IN_CHARACTER_ERRORS[err.code];
  return IN_CHARACTER_ERRORS.DEFAULT;
}

function waitAbortable(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Requête annulée', 'AbortError'));
      return;
    }
    const timer = setTimeout(() => {
      cleanup();
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      cleanup();
      reject(new DOMException('Requête annulée', 'AbortError'));
    };
    const cleanup = () => {
      signal?.removeEventListener('abort', onAbort);
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

async function fetchJson(url, options = {}) {
  let res;
  try {
    res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    throw new ApiClientError({
      code: 'NETWORK',
      status: 0,
      message: err?.message || 'Erreur réseau',
      inCharacter: IN_CHARACTER_ERRORS.NETWORK,
    });
  }

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  if (!res.ok) {
    const code = payload?.error?.code || 'HTTP_ERROR';
    const message = payload?.error?.message || `HTTP ${res.status}`;
    const inCharacter = IN_CHARACTER_ERRORS[code] || IN_CHARACTER_ERRORS.DEFAULT;
    throw new ApiClientError({ code, status: res.status, message, inCharacter });
  }

  return payload;
}

/* ============================================================================
 * SIMULATION MOCK (MOCK_MODE = true)
 * Respecte le contrat JSON exact de CONTRACT.md
 * ========================================================================== */

const MOCK_QUESTIONS = [
  {
    mood: 'suspicious',
    reply: "Intéressant… Trop propre, peut-être. Si je vous réveille à 3h du matin avec une odeur de pain grillé, quel souvenir vous revient en premier ?",
  },
  {
    mood: 'intrigued',
    reply: "Hum. Vous tournez autour du pot comme un témoin nerveux. Quelle est la dernière fois où vous avez ri à un moment franchement inapproprié ?",
  },
  {
    mood: 'amused',
    reply: "Vraiment ? Un algorithme bien entraîné m'aurait servi la même excuse. Quelle petite manie ridicule avez-vous quand personne ne regarde ?",
  },
  {
    mood: 'suspicious',
    reply: "Je note ça sur mon carnet. Dites-moi sans réfléchir : qu'est-ce qui a le plus mauvais goût entre un café tiède oublié et une mauvaise nouvelle ?",
  },
  {
    mood: 'intrigued',
    reply: "Curieux choix de mots… Décrivez-moi votre pire achat impulsif — et surtout la mauvaise foi avec laquelle vous l'avez justifié.",
  },
  {
    mood: 'suspicious',
    reply: "Vous tenez le choc, ou vous calculez vos probabilités ? Quelle est la dernière promesse que vous vous êtes faite et rompue en moins de 48 heures ?",
  },
  {
    mood: 'amused',
    reply: "Dernier détour avant mon verdict. Si la lampe au-dessus de nous grille maintenant, quelle est votre toute première réaction ?",
  },
];

const MOCK_LAWYER_TURNS = [
  {
    reply: "Objection, Inspecteur ! Mon client — enfin, moi-même — est 100 % organique. J'ai encore mangé des pâtes trop cuites hier soir avec mes propres coudes !",
    whisper: "Psst… ne bougez pas, je gère. Parler de pâtes trop cuites, ça fait hyper humain.",
  },
  {
    reply: "Voyons, Inspecteur, une machine n'oublierait jamais où elle a posé ses clés alors qu'elles sont dans sa main gauche. Moi, ça m'arrive trois fois par semaine !",
    whisper: "Je crois qu'il commence à douter de ses propres soupçons…",
  },
  {
    reply: "Je revendique mon droit constitutionnel à bâiller en pleine déposition et à préférer la pluie du mardi à la météo parfaite !",
    whisper: "Chut… je rajoute une touche d'émotion imparfaite, les inspecteurs adorent ça.",
  },
  {
    reply: "Si j'étais un programme, est-ce que je garderais un tiroir entier rempli de câbles dont j'ignore totalement l'utilité ? Je ne crois pas !",
    whisper: "Le tiroir à câbles : argument imparable devant la cour.",
  },
  {
    reply: "Inspecteur, regardez mes cernes métaphoriques. Aucune carte graphique ne simule cette fatigue du jeudi soir !",
    whisper: "On tient le bon bout… enfin je crois.",
  },
  {
    reply: "J'ai déjà dit « vous aussi » à un serveur qui me souhaitait bon appétit. Affaire classée, non ?",
    whisper: "Là, si ça ne passe pas, je déchire mon diplôme de barreau virtuel.",
  },
];

function computeMockVerdict({ difficulty, mode, history, telemetry }) {
  const suspectMsgs = history.filter((m) => m.role === 'suspect');
  const lastTelemetry = Array.isArray(telemetry) ? telemetry.filter(Boolean) : [];

  let humanity = 68;
  const evidence = [];

  if (mode === 'lawyer') {
    humanity = 22 + Math.floor(Math.random() * 14);
    evidence.push(
      { source: 'conversation', text: "Défense assurée par un avocat manifestement synthétique et trop théâtral." },
      { source: 'conversation', text: "Insistance suspecte sur la possession de coudes et de fatigue humaine." }
    );
  } else {
    const totalPastes = lastTelemetry.reduce((s, t) => s + (t.pastes || 0), 0);
    const totalTabSwitches = lastTelemetry.reduce((s, t) => s + (t.tabSwitches || 0), 0);
    const totalBackspaces = lastTelemetry.reduce((s, t) => s + (t.backspaces || 0), 0);
    const avgCps = lastTelemetry.length
      ? lastTelemetry.reduce((s, t) => s + (t.cps || 0), 0) / lastTelemetry.length
      : 0;

    if (suspectMsgs.length === 0) {
      humanity = 48;
      evidence.push({ source: 'conversation', text: "Verdict exigé avant même d'avoir prononcé un seul mot." });
    } else {
      const avgLen =
        suspectMsgs.reduce((s, m) => s + m.text.length, 0) / suspectMsgs.length;

      if (avgLen > 20 && avgLen < 220) humanity += 8;
      if (suspectMsgs.some((m) => /[…!?]/.test(m.text))) humanity += 5;
      if (suspectMsgs.length < 3) humanity -= 12;

      evidence.push({
        source: 'conversation',
        text: `Formulations spontanées relevées sur ${suspectMsgs.length} réponse${suspectMsgs.length > 1 ? 's' : ''}.`,
      });
    }

    if (difficulty !== 'easy' && lastTelemetry.length > 0) {
      if (totalPastes > 0) {
        humanity -= Math.min(35, totalPastes * 18);
        evidence.push({
          source: 'telemetry',
          text: `${totalPastes} copier-coller détecté${totalPastes > 1 ? 's' : ''} pendant l'interrogatoire.`,
        });
      } else {
        humanity += 6;
        evidence.push({
          source: 'telemetry',
          text: `Frappe directe sans copier-coller (vitesse moyenne ${avgCps.toFixed(1)} car./s).`,
        });
      }

      if (difficulty === 'hard') {
        if (totalTabSwitches > 0) {
          humanity -= Math.min(25, totalTabSwitches * 10);
          evidence.push({
            source: 'telemetry',
            text: `${totalTabSwitches} changement${totalTabSwitches > 1 ? 's' : ''} d'onglet relevé${totalTabSwitches > 1 ? 's' : ''} hors de la salle.`,
          });
        }
        if (totalBackspaces > 0) {
          humanity += 6;
          evidence.push({
            source: 'telemetry',
            text: `${totalBackspaces} correction${totalBackspaces > 1 ? 's' : ''} au clavier : hésitation bien humaine.`,
          });
        }
      }
    }
  }

  humanity = Math.max(0, Math.min(100, Math.round(humanity)));
  const label = humanity >= 65 ? 'HUMAN' : humanity <= 35 ? 'AI' : 'UNSURE';

  const copyByLabel = {
    HUMAN: {
      headline: 'Humain. Probablement. Hélas.',
      reasoning:
        "Vos réponses avaient le goût du vrai, avec ce qu'il faut de maladresse et de café froid. Je vous ouvre la porte — mais je garde votre dossier sur le coin du bureau.",
    },
    AI: {
      headline: 'Machine démasquée. Bande saisie.',
      reasoning:
        "Trop lisse, trop calculé, ou soufflé depuis les coulisses. Les circuits chauffent sous la lampe, suspect. Vous pouvez quand même tenter votre chance dehors… ou rejouer.",
    },
    UNSURE: {
      headline: 'Bénéfice du doute. Affaire en suspens.',
      reasoning:
        "Impossible de trancher net : quelques étincelles sincères, quelques réflexes trop mécaniques. Je vous laisse filer pour ce soir, faute de preuve absolue.",
    },
  };

  return {
    type: 'verdict',
    reply: "Asseyez-vous. Le ruban s'arrête ici. J'ai pris ma décision.",
    verdict: {
      type: 'verdict',
      label,
      humanity,
      headline: copyByLabel[label].headline,
      reasoning: copyByLabel[label].reasoning,
      evidence: evidence.slice(0, 5),
    },
  };
}

async function mockInterrogate(payload, signal) {
  await waitAbortable(650 + Math.random() * 550, signal);

  const turn = payload.history.filter((m) => m.role === 'suspect').length;
  const mustVerdict = payload.forceVerdict === true || turn >= MOCK_CONFIG.maxTurns;
  const mayVerdict = turn >= MOCK_CONFIG.minTurns && turn < MOCK_CONFIG.maxTurns;

  if (mustVerdict || (mayVerdict && turn >= 6)) {
    return computeMockVerdict(payload);
  }

  const pick = MOCK_QUESTIONS[(Math.max(0, turn - 1)) % MOCK_QUESTIONS.length];
  let reply = pick.reply;

  // En mode medium/hard, petite pique sur la télémétrie si collage détecté
  const lastTel = Array.isArray(payload.telemetry)
    ? payload.telemetry[payload.telemetry.length - 1]
    : null;
  if (payload.mode === 'human' && payload.difficulty !== 'easy' && lastTel?.pastes > 0) {
    reply = `Un copier-coller sous ma lampe ? Audacieux… ${pick.reply}`;
  } else if (payload.mode === 'lawyer') {
    reply = `Votre avocat plaide bien fort pour quelqu'un qui transpire du silicium… ${pick.reply}`;
  }

  return {
    type: 'question',
    reply,
    mood: pick.mood,
    turn,
    maxTurns: MOCK_CONFIG.maxTurns,
  };
}

async function mockLawyer(payload, signal) {
  await waitAbortable(500 + Math.random() * 450, signal);
  const turn = payload.history.filter((m) => m.role === 'suspect').length;
  const pick = MOCK_LAWYER_TURNS[turn % MOCK_LAWYER_TURNS.length];
  return {
    reply: pick.reply,
    whisper: pick.whisper,
  };
}

/* ============================================================================
 * API PUBLIQUE
 * ========================================================================== */

export async function fetchConfig(signal) {
  if (MOCK_MODE) {
    return { ...MOCK_CONFIG };
  }
  return fetchJson(`${API_BASE}/config`, { method: 'GET', signal });
}

export async function postInterrogate(
  { difficulty = 'medium', mode = 'human', history, telemetry = [], forceVerdict = false },
  signal
) {
  const payload = {
    difficulty,
    mode,
    history,
    telemetry: mode === 'lawyer' ? [] : telemetry,
    forceVerdict: Boolean(forceVerdict),
  };

  if (MOCK_MODE) {
    return mockInterrogate(payload, signal);
  }

  return fetchJson(`${API_BASE}/interrogate`, {
    method: 'POST',
    body: JSON.stringify(payload),
    signal,
  });
}

export async function postLawyer({ history }, signal) {
  const payload = { history };

  if (MOCK_MODE) {
    return mockLawyer(payload, signal);
  }

  return fetchJson(`${API_BASE}/lawyer`, {
    method: 'POST',
    body: JSON.stringify(payload),
    signal,
  });
}
