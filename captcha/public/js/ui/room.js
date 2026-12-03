/**
 * Contrôleur UI de la salle d'interrogatoire :
 * - Effet machine à écrire dans la bulle de l'inspecteur
 * - Verrouillage de la saisie pendant la génération
 * - Affichage du whisper (aparté) de l'avocat IA
 * - Affichage du mood, compteur de tours, transcription et gestion d'image fallback
 */

const MOOD_LABELS = {
  neutral: 'Impassible',
  suspicious: 'Méfiant',
  amused: 'Amusé',
  intrigued: 'Intrigué',
};

const DIFFICULTY_LABELS = {
  easy: 'FACILE',
  medium: 'MOYEN',
  hard: 'DIFFICILE',
};

const prefersReducedMotion = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createRoomUI() {
  const els = {
    stage: document.getElementById('room-stage'),
    parallaxScene: document.getElementById('parallax-scene'),
    badgeDifficulty: document.getElementById('badge-difficulty'),
    turnCounter: document.getElementById('turn-counter'),
    bubble: document.getElementById('inspector-bubble'),
    inspectorText: document.getElementById('inspector-text'),
    moodLabel: document.getElementById('inspector-mood-label'),
    thinking: document.getElementById('inspector-thinking'),
    thinkingLabel: document.getElementById('inspector-thinking-label'),
    whisperBox: document.getElementById('lawyer-whisper'),
    whisperText: document.getElementById('lawyer-whisper-text'),
    suspectEcho: document.getElementById('suspect-echo'),
    suspectEchoRole: document.getElementById('suspect-echo-role'),
    suspectEchoText: document.getElementById('suspect-echo-text'),
    spectatorBanner: document.getElementById('spectator-banner'),
    spectatorStatus: document.getElementById('spectator-status'),
    verdictThinking: document.getElementById('verdict-thinking-overlay'),
    input: document.getElementById('suspect-input'),
    btnSend: document.getElementById('btn-send'),
    btnLawyer: document.getElementById('btn-lawyer'),
    btnForceVerdict: document.getElementById('btn-force-verdict'),
    btnQuit: document.getElementById('btn-quit'),
    statusHint: document.getElementById('status-hint'),
    charCounter: document.getElementById('char-counter'),
    transcriptBtn: document.getElementById('btn-transcript'),
    transcriptCount: document.getElementById('transcript-count'),
    transcriptDrawer: document.getElementById('transcript-drawer'),
    transcriptList: document.getElementById('transcript-list'),
    transcriptClose: document.getElementById('btn-close-transcript'),
  };

  let typewriterTimer = null;
  let whisperTimer = null;

  // Parallaxe subtil à la souris (fond, inspecteur, bureau uniquement ; pas la lampe/lumière)
  const parallaxLayers = els.parallaxScene
    ? Array.from(els.parallaxScene.querySelectorAll('.parallax-layer[data-depth]'))
    : [];

  if (parallaxLayers.length > 0) {
    const MAX_X = 32;
    const MAX_Y = 16;
    const LERP = 0.08;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    const renderParallax = () => {
      currentX += (targetX - currentX) * LERP;
      currentY += (targetY - currentY) * LERP;

      for (const layer of parallaxLayers) {
        const depth = Number(layer.dataset.depth) || 0.5;
        const dx = (-currentX * MAX_X * depth).toFixed(2);
        const dy = (-currentY * MAX_Y * depth).toFixed(2);
        layer.style.setProperty('--px', `${dx}px`);
        layer.style.setProperty('--py', `${dy}px`);
      }

      if (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002) {
        rafId = requestAnimationFrame(renderParallax);
      } else {
        rafId = null;
      }
    };

    const scheduleParallax = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(renderParallax);
      }
    };

    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'touch') return;
        const nx = (e.clientX / window.innerWidth) * 2 - 1;
        const ny = (e.clientY / window.innerHeight) * 2 - 1;
        targetX = Math.max(-1, Math.min(1, nx));
        targetY = Math.max(-1, Math.min(1, ny));
        scheduleParallax();
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => {
      targetX = 0;
      targetY = 0;
      scheduleParallax();
    });
  }

  // Compteur de caractères
  const updateCharCounter = () => {
    const len = els.input.value.length;
    els.charCounter.textContent = `${len} / 500`;
    els.charCounter.classList.toggle('is-near-limit', len >= 440);
  };
  els.input.addEventListener('input', updateCharCounter);

  // Tiroir transcription
  const toggleTranscript = (forceState) => {
    const willOpen = typeof forceState === 'boolean' ? forceState : els.transcriptDrawer.hidden;
    els.transcriptDrawer.hidden = !willOpen;
    els.transcriptBtn.setAttribute('aria-expanded', String(willOpen));
  };
  els.transcriptBtn.addEventListener('click', () => toggleTranscript());
  els.transcriptClose.addEventListener('click', () => toggleTranscript(false));

  function stopTypewriter() {
    if (typewriterTimer !== null) {
      clearTimeout(typewriterTimer);
      typewriterTimer = null;
    }
    els.inspectorText.classList.remove('is-typing');
  }

  function typeInspectorMessage(text, { instant = false, isError = false } = {}) {
    stopTypewriter();
    els.thinking.hidden = true;
    els.bubble.classList.toggle('is-error', isError);

    const content = String(text || '');
    if (instant || prefersReducedMotion() || content.length === 0) {
      els.inspectorText.textContent = content;
      return Promise.resolve();
    }

    els.inspectorText.textContent = '';
    els.inspectorText.classList.add('is-typing');

    return new Promise((resolve) => {
      let i = 0;
      const step = () => {
        // Vitesse dynamique agréable : ~22ms par caractère, courte pause sur la ponctuation
        const ch = content[i];
        els.inspectorText.textContent += ch;
        i += 1;

        if (i >= content.length) {
          typewriterTimer = null;
          els.inspectorText.classList.remove('is-typing');
          resolve();
          return;
        }

        const delay = /[.,;:!?…]/.test(ch) ? 75 : 20;
        typewriterTimer = setTimeout(step, delay);
      };
      step();
    });
  }

  function setThinking(visible, label = "L'inspecteur vous dévisage…") {
    if (visible) {
      stopTypewriter();
      els.thinkingLabel.textContent = label;
      els.thinking.hidden = false;
    } else {
      els.thinking.hidden = true;
    }
  }

  function setMood(mood = 'neutral') {
    const safeMood = MOOD_LABELS[mood] ? mood : 'neutral';
    els.stage.dataset.mood = safeMood;
    els.moodLabel.textContent = MOOD_LABELS[safeMood];
  }

  function setHeaderMeta({ difficulty, turn, maxTurns, mainSiteUrl }) {
    if (difficulty) {
      els.badgeDifficulty.textContent = DIFFICULTY_LABELS[difficulty] || difficulty.toUpperCase();
      els.badgeDifficulty.dataset.level = difficulty;
    }
    if (typeof turn === 'number' && typeof maxTurns === 'number') {
      els.turnCounter.textContent = `Tour ${turn} / ${maxTurns}`;
    }
    if (mainSiteUrl) {
      els.btnQuit.href = mainSiteUrl;
    }
  }

  function setInputLocked(locked, placeholderHint) {
    els.input.disabled = locked;
    els.btnSend.disabled = locked;
    if (placeholderHint !== undefined) {
      els.statusHint.textContent = placeholderHint;
    }
    if (!locked) {
      els.input.focus();
    }
  }

  function setActionButtons({ canLawyer = true, canForceVerdict = true, lawyerActive = false }) {
    els.btnLawyer.disabled = !canLawyer;
    els.btnLawyer.classList.toggle('is-active', lawyerActive);
    els.btnLawyer.textContent = lawyerActive
      ? 'Avocat en train de plaider…'
      : 'Faire appel à mon avocat (IA)';
    els.btnForceVerdict.disabled = !canForceVerdict;
  }

  function setSpectatorBanner(visible, statusText = 'L’avocat prépare sa plaidoirie…') {
    els.spectatorBanner.hidden = !visible;
    if (statusText) {
      els.spectatorStatus.textContent = statusText;
    }
  }

  function showWhisper(text) {
    if (whisperTimer !== null) {
      clearTimeout(whisperTimer);
      whisperTimer = null;
    }
    const clean = (text || '').trim();
    if (!clean) {
      els.whisperBox.hidden = true;
      return;
    }
    els.whisperText.textContent = `« ${clean} »`;
    els.whisperBox.hidden = false;
    els.whisperBox.classList.remove('is-popping');
    void els.whisperBox.offsetWidth;
    els.whisperBox.classList.add('is-popping');
  }

  function hideWhisper() {
    if (whisperTimer !== null) {
      clearTimeout(whisperTimer);
      whisperTimer = null;
    }
    els.whisperBox.hidden = true;
  }

  function showSuspectEcho(text, isLawyer = false) {
    const clean = (text || '').trim();
    if (!clean) {
      els.suspectEcho.hidden = true;
      return;
    }
    els.suspectEchoRole.textContent = isLawyer ? 'AVOCAT IA (POUR VOUS)' : 'VOUS';
    els.suspectEcho.classList.toggle('is-lawyer', isLawyer);
    els.suspectEchoText.textContent = clean;
    els.suspectEcho.hidden = false;
  }

  function hideSuspectEcho() {
    els.suspectEcho.hidden = true;
  }

  function setVerdictThinking(visible) {
    els.verdictThinking.hidden = !visible;
  }

  function renderTranscript(history, mode = 'human') {
    els.transcriptCount.textContent = String(history.length);
    els.transcriptList.innerHTML = '';
    for (const msg of history) {
      const li = document.createElement('li');
      li.className = `transcript-item is-${msg.role}`;
      const speaker = document.createElement('strong');
      speaker.textContent =
        msg.role === 'inspector'
          ? 'Inspecteur Turing'
          : mode === 'lawyer'
            ? 'Suspect / Avocat'
            : 'Vous';
      const body = document.createElement('span');
      body.textContent = msg.text;
      li.append(speaker, body);
      els.transcriptList.appendChild(li);
    }
    els.transcriptList.scrollTop = els.transcriptList.scrollHeight;
  }

  function clearInput() {
    els.input.value = '';
    updateCharCounter();
  }

  function getInputValue() {
    return els.input.value;
  }

  function resetRoomVisuals() {
    stopTypewriter();
    els.bubble.classList.remove('is-error');
    setThinking(false);
    hideWhisper();
    hideSuspectEcho();
    setSpectatorBanner(false);
    setVerdictThinking(false);
    toggleTranscript(false);
    clearInput();
  }

  return {
    els,
    typeInspectorMessage,
    setThinking,
    setMood,
    setHeaderMeta,
    setInputLocked,
    setActionButtons,
    setSpectatorBanner,
    showWhisper,
    hideWhisper,
    showSuspectEcho,
    hideSuspectEcho,
    setVerdictThinking,
    renderTranscript,
    clearInput,
    getInputValue,
    resetRoomVisuals,
  };
}
