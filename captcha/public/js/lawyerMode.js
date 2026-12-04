/**
 * Mode Spectateur — Avocat IA vs Inspecteur Turing.
 * Boucle conforme à CONTRACT.md :
 *   loop:
 *     await Promise.all([sleep(2500), POST /api/lawyer]) -> push suspect
 *     await Promise.all([sleep(2500), POST /api/interrogate { mode: "lawyer" }])
 *     si type === "verdict" -> verdict, stop ; sinon push inspector et recommencer
 */

import { state, countSuspectMessages } from './state.js';
import { postLawyer, postInterrogate, getInCharacterError } from './api.js';

const TURN_DELAY_MS = 2500;

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Mode spectateur interrompu', 'AbortError'));
      return;
    }
    const id = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(id);
      reject(new DOMException('Mode spectateur interrompu', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export function createLawyerModeController({ roomUI, telemetry, onVerdict }) {
  let activeController = null;

  function isRunning() {
    return activeController !== null;
  }

  function stop() {
    if (activeController) {
      activeController.abort();
      activeController = null;
    }
  }

  async function start() {
    if (state.phase !== 'playing' || state.mode === 'lawyer') return;

    stop();
    const controller = new AbortController();
    activeController = controller;
    const { signal } = controller;

    state.mode = 'lawyer';
    telemetry.stop();

    roomUI.setInputLocked(
      true,
      'Mode spectateur actif : votre avocat IA répond à votre place.'
    );
    roomUI.setActionButtons({
      canLawyer: false,
      canForceVerdict: true,
      lawyerActive: true,
    });
    roomUI.setSpectatorBanner(true, 'Votre avocat ajuste sa cravate…');

    try {
      while (!signal.aborted && state.phase === 'playing') {
        // Garde-fou : /api/lawyer exige que le dernier message vienne de l'inspecteur
        const lastMsg = state.history[state.history.length - 1];
        if (!lastMsg || lastMsg.role !== 'inspector') {
          break;
        }

        // 1. L'avocat IA formule sa réponse (+ tempo minimum 2,5s)
        roomUI.setSpectatorBanner(true, 'Votre avocat prépare sa plaidoirie…');
        roomUI.setThinking(false);

        const [, lawyerRes] = await Promise.all([
          sleep(TURN_DELAY_MS, signal),
          postLawyer({ history: state.history }, signal),
        ]);

        if (signal.aborted) break;

        const lawyerReply = (lawyerRes?.reply || '').trim() || '[silence]';
        state.history.push({ role: 'suspect', text: lawyerReply });
        state.turn = countSuspectMessages();

        // Affiche la réplique de l'avocat + aparté décoratif (jamais ajouté à history)
        roomUI.showSuspectEcho(lawyerReply, true);
        if (lawyerRes?.whisper) {
          roomUI.showWhisper(lawyerRes.whisper);
        } else {
          roomUI.hideWhisper();
        }
        roomUI.renderTranscript(state.history, 'lawyer');
        roomUI.setHeaderMeta({
          turn: state.turn,
          maxTurns: state.config.maxTurns,
        });

        // 2. L'inspecteur réagit à l'avocat (+ tempo minimum 2,5s)
        roomUI.setSpectatorBanner(true, "L'Inspecteur Turing écoute votre avocat…");
        roomUI.setThinking(true, "L'inspecteur observe votre avocat…");

        const [, interrogateRes] = await Promise.all([
          sleep(TURN_DELAY_MS, signal),
          postInterrogate(
            {
              difficulty: state.difficulty,
              mode: 'lawyer',
              history: state.history,
              telemetry: [],
              forceVerdict: false,
            },
            signal
          ),
        ]);

        if (signal.aborted) break;

        roomUI.setThinking(false);

        if (interrogateRes.type === 'verdict') {
          activeController = null;
          roomUI.setSpectatorBanner(true, 'Verdict imminent…');
          await onVerdict(interrogateRes, signal);
          return;
        }

        // Nouvelle question de l'inspecteur
        state.mood = interrogateRes.mood || 'neutral';
        state.turn =
          typeof interrogateRes.turn === 'number'
            ? interrogateRes.turn
            : countSuspectMessages();
        state.history.push({ role: 'inspector', text: interrogateRes.reply });

        roomUI.setMood(state.mood);
        roomUI.setHeaderMeta({
          turn: state.turn,
          maxTurns: interrogateRes.maxTurns || state.config.maxTurns,
        });
        roomUI.renderTranscript(state.history, 'lawyer');
        await roomUI.typeInspectorMessage(interrogateRes.reply);
      }
    } catch (err) {
      if (err?.name === 'AbortError') {
        return;
      }

      // Évite de laisser un message suspect orphelin si /api/interrogate a échoué
      if (state.history[state.history.length - 1]?.role === 'suspect') {
        state.history.pop();
        state.turn = countSuspectMessages();
        roomUI.renderTranscript(state.history, 'human');
        roomUI.setHeaderMeta({
          turn: state.turn,
          maxTurns: state.config.maxTurns,
        });
      }

      // Erreur réseau ou API en plein mode spectateur : réplique en personnage + pause propre
      roomUI.setThinking(false);
      await roomUI.typeInspectorMessage(getInCharacterError(err), { isError: true });
      roomUI.setSpectatorBanner(
        true,
        'Incident de bande — Cliquez sur « Passer au verdict » ou relancez votre avocat.'
      );
      state.mode = 'human';
      roomUI.setInputLocked(false, 'Vous pouvez reprendre la parole ou rappeler votre avocat.');
      roomUI.setActionButtons({
        canLawyer: true,
        canForceVerdict: true,
        lawyerActive: false,
      });
      telemetry.startTurn();
    } finally {
      if (activeController === controller) {
        activeController = null;
      }
    }
  }

  return { start, stop, isRunning };
}
