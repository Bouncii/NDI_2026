/**
 * Point d'entrée et orchestration complète de l'interrogatoire
 * — To IA or not to BE (Inspecteur Turing)
 */

import {
  state,
  setConfig,
  resetSession,
  unlockHardMode,
  countSuspectMessages,
} from './state.js';
import { pickRandomOpener } from './openers.js';
import { fetchConfig, postInterrogate, getInCharacterError } from './api.js';
import { createTelemetryCollector } from './telemetry.js';
import { createRoomUI } from './ui/room.js';
import { createTutorialModal } from './ui/tutorial.js';
import { createDifficultyModal } from './ui/difficulty.js';
import { createVerdictModal } from './ui/verdict.js';
import { createLawyerModeController } from './lawyerMode.js';

const roomUI = createRoomUI();
const telemetry = createTelemetryCollector(roomUI.els.input);

let requestController = null;

function abortActiveRequest() {
  if (requestController) {
    requestController.abort();
    requestController = null;
  }
}

function createAbortSignal() {
  abortActiveRequest();
  requestController = new AbortController();
  return requestController.signal;
}

const verdictModal = createVerdictModal({
  roomUI,
  onReplay: () => {
    difficultyModal.open({ cancellable: false });
  },
});

const lawyerController = createLawyerModeController({
  roomUI,
  telemetry,
  onVerdict: handleVerdictResponse,
});

const difficultyModal = createDifficultyModal({
  onStart: () => {
    startNewInterrogation();
  },
});

const tutorialModal = createTutorialModal();

async function handleVerdictResponse(response, externalSignal) {
  state.phase = 'thinking';
  state.busy = true;
  telemetry.stop();

  roomUI.setInputLocked(true, "L'inspecteur rend son verdict…");
  roomUI.setActionButtons({
    canLawyer: false,
    canForceVerdict: false,
    lawyerActive: state.mode === 'lawyer',
  });

  if (response.reply) {
    state.history.push({ role: 'inspector', text: response.reply });
    roomUI.renderTranscript(state.history, state.mode);
    await roomUI.typeInspectorMessage(response.reply);
  }

  // Déblocage du mode Difficile après une partie terminée en mode Moyen (en jouant soi-même)
  if (state.difficulty === 'medium' && state.mode === 'human') {
    state.justUnlockedHard = unlockHardMode();
  }

  state.verdict = response.verdict;
  state.phase = 'verdict';

  const signal = externalSignal || createAbortSignal();
  try {
    await verdictModal.reveal(response.verdict, {
      turns: countSuspectMessages(),
      difficulty: state.difficulty,
      mode: state.mode,
      justUnlockedHard: state.justUnlockedHard,
      signal,
    });
  } catch (err) {
    if (err?.name !== 'AbortError') {
      console.error('Erreur affichage verdict:', err);
    }
  } finally {
    state.busy = false;
  }
}

async function startNewInterrogation() {
  lawyerController.stop();
  abortActiveRequest();
  verdictModal.close();

  const opener = pickRandomOpener();
  resetSession(opener);

  roomUI.resetRoomVisuals();
  roomUI.setMood('neutral');
  roomUI.setHeaderMeta({
    difficulty: state.difficulty,
    turn: 0,
    maxTurns: state.config.maxTurns,
    mainSiteUrl: state.config.mainSiteUrl,
  });
  roomUI.renderTranscript(state.history, 'human');
  roomUI.setInputLocked(true, "L'inspecteur ouvre votre dossier…");
  roomUI.setActionButtons({
    canLawyer: false,
    canForceVerdict: false,
    lawyerActive: false,
  });

  await roomUI.typeInspectorMessage(opener);

  // Vérifie qu'on n'a pas changé de phase entre-temps
  if (state.phase !== 'playing') return;

  roomUI.setInputLocked(false, 'Répondez naturellement. Le magnétophone enregistre.');
  roomUI.setActionButtons({
    canLawyer: true,
    canForceVerdict: true, // Actif dès le 1er tour
    lawyerActive: false,
  });
  telemetry.startTurn();
}

async function submitAnswer() {
  if (state.phase !== 'playing' || state.mode !== 'human' || state.busy) return;

  const rawText = roomUI.getInputValue().trim();
  if (!rawText) {
    roomUI.els.input.focus();
    roomUI.els.statusHint.textContent =
      "Écrivez au moins un mot… ou cliquez sur « Passer au verdict » si vous gardez le silence.";
    return;
  }

  state.busy = true;
  const turnTelemetry = telemetry.snapshot(rawText);
  const candidateHistory = [...state.history, { role: 'suspect', text: rawText }];
  const candidateTelemetry = [...state.telemetry, turnTelemetry];

  // On verrouille sans effacer le texte : en cas d'erreur API, le suspect ne perd rien
  roomUI.setInputLocked(true, "L'inspecteur examine votre réponse…");
  roomUI.setActionButtons({
    canLawyer: false,
    canForceVerdict: false,
    lawyerActive: false,
  });
  roomUI.setThinking(true, "L'inspecteur note quelque chose sur son carnet…");

  const signal = createAbortSignal();

  try {
    const res = await postInterrogate(
      {
        difficulty: state.difficulty,
        mode: 'human',
        history: candidateHistory,
        telemetry: candidateTelemetry,
        forceVerdict: false,
      },
      signal
    );

    // Succès : on valide le tour et on efface la zone de saisie
    state.history = candidateHistory;
    state.telemetry = candidateTelemetry;
    state.turn =
      typeof res.turn === 'number' ? res.turn : countSuspectMessages();

    roomUI.clearInput();
    roomUI.showSuspectEcho(rawText, false);
    roomUI.renderTranscript(state.history, 'human');
    roomUI.setHeaderMeta({
      turn: state.turn,
      maxTurns: res.maxTurns || state.config.maxTurns,
    });
    roomUI.setThinking(false);

    if (res.type === 'verdict') {
      await handleVerdictResponse(res);
      return;
    }

    state.mood = res.mood || 'neutral';
    state.history.push({ role: 'inspector', text: res.reply });
    roomUI.setMood(state.mood);
    roomUI.renderTranscript(state.history, 'human');

    await roomUI.typeInspectorMessage(res.reply);

    state.busy = false;
    roomUI.setInputLocked(false, 'À vous de répondre.');
    roomUI.setActionButtons({
      canLawyer: true,
      canForceVerdict: true,
      lawyerActive: false,
    });
    telemetry.startTurn();
  } catch (err) {
    if (err?.name === 'AbortError') {
      state.busy = false;
      return;
    }

    // Erreur API : réplique en personnage SANS effacer le texte saisi par l'utilisateur
    roomUI.setThinking(false);
    await roomUI.typeInspectorMessage(getInCharacterError(err), { isError: true });

    state.busy = false;
    roomUI.setInputLocked(
      false,
      'Votre réponse a été conservée. Vous pouvez réessayer de l’envoyer.'
    );
    roomUI.setActionButtons({
      canLawyer: true,
      canForceVerdict: true,
      lawyerActive: false,
    });
  }
}

async function forceVerdictNow() {
  if (state.phase !== 'playing') return;

  // Si l'avocat IA est en train de tourner, on coupe proprement la boucle spectateur
  if (lawyerController.isRunning()) {
    lawyerController.stop();
  }
  abortActiveRequest();

  state.busy = true;
  telemetry.stop();

  // Si l'utilisateur avait déjà rédigé une réponse dans le champ, on l'inclut si pertinente ?
  // Non : CONTRACT.md autorise forceVerdict avec dernier message = inspector,
  // et évite d'envoyer un brouillon inachevé.
  roomUI.setInputLocked(true, "Vous tapez sur la table et exigez le verdict…");
  roomUI.setActionButtons({
    canLawyer: false,
    canForceVerdict: false,
    lawyerActive: state.mode === 'lawyer',
  });
  roomUI.setThinking(true, "L'inspecteur soupire et referme son carnet…");

  const signal = createAbortSignal();

  try {
    const res = await postInterrogate(
      {
        difficulty: state.difficulty,
        mode: state.mode,
        history: state.history,
        telemetry: state.mode === 'lawyer' ? [] : state.telemetry,
        forceVerdict: true,
      },
      signal
    );

    roomUI.setThinking(false);
    if (res.type === 'verdict') {
      await handleVerdictResponse(res);
      return;
    }

    // Sécurité défensive (le serveur garantit verdict quand forceVerdict: true)
    state.busy = false;
    roomUI.setInputLocked(false, 'À vous de répondre.');
    roomUI.setActionButtons({
      canLawyer: state.mode === 'human',
      canForceVerdict: true,
      lawyerActive: state.mode === 'lawyer',
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      state.busy = false;
      return;
    }

    roomUI.setThinking(false);
    await roomUI.typeInspectorMessage(getInCharacterError(err), { isError: true });
    state.busy = false;
    roomUI.setInputLocked(
      state.mode === 'lawyer',
      'Incident technique — cliquez à nouveau sur « Passer au verdict ».'
    );
    roomUI.setActionButtons({
      canLawyer: state.mode === 'human',
      canForceVerdict: true,
      lawyerActive: state.mode === 'lawyer',
    });
  }
}

function bindEvents() {
  const form = document.getElementById('answer-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    submitAnswer();
  });

  // Entrée envoie, Maj+Entrée insère un saut de ligne
  roomUI.els.input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitAnswer();
    }
  });

  roomUI.els.btnForceVerdict.addEventListener('click', () => {
    forceVerdictNow();
  });

  roomUI.els.btnLawyer.addEventListener('click', () => {
    if (state.phase === 'playing' && state.mode === 'human' && !state.busy) {
      lawyerController.start();
    }
  });

  document.getElementById('btn-help').addEventListener('click', () => {
    tutorialModal.open(null);
  });

  document.getElementById('btn-change-difficulty').addEventListener('click', () => {
    difficultyModal.open({ cancellable: state.phase !== 'idle' });
  });

  // Coupe proprement toute boucle/requête en cours si l'utilisateur quitte
  roomUI.els.btnQuit.addEventListener('click', () => {
    lawyerController.stop();
    abortActiveRequest();
  });

  window.addEventListener('beforeunload', () => {
    lawyerController.stop();
    abortActiveRequest();
  });
}

async function bootstrap() {
  bindEvents();

  // Chargement de /api/config (non bloquant en cas d'erreur)
  try {
    const cfg = await fetchConfig();
    setConfig(cfg);
  } catch {
    // On conserve la configuration par défaut
  }

  roomUI.setHeaderMeta({
    difficulty: state.difficulty,
    turn: 0,
    maxTurns: state.config.maxTurns,
    mainSiteUrl: state.config.mainSiteUrl,
  });
  roomUI.setInputLocked(true, 'Préparation de la salle d’interrogatoire…');
  roomUI.setActionButtons({
    canLawyer: false,
    canForceVerdict: false,
    lawyerActive: false,
  });

  if (!state.tutorialSeen) {
    tutorialModal.open(() => {
      difficultyModal.open({ cancellable: false });
    });
  } else {
    difficultyModal.open({ cancellable: false });
  }
}

bootstrap();
