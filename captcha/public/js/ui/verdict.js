/**
 * Écran de verdict (feuille de bloc-notes jaune) :
 * - Animation réflexion ~2s -> apparition feuille jaune -> barre de % animée
 *   -> tampon HUMAIN / IA / PAS SÛR -> liste de preuves 💬 / 📡
 *   -> boutons "Accéder au site" et "Rejouer"
 */

import { state } from '../state.js';

const STAMP_CONFIG = {
  HUMAN: { text: 'HUMAIN', className: 'stamp-human' },
  AI: { text: 'IA', className: 'stamp-ai' },
  UNSURE: { text: 'PAS SÛR — BÉNÉFICE DU DOUTE', className: 'stamp-unsure' },
};

const DIFF_FR = {
  easy: 'Facile',
  medium: 'Moyen',
  hard: 'Difficile',
};

const prefersReducedMotion = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Annulé', 'AbortError'));
      return;
    }
    const id = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(id);
      reject(new DOMException('Annulé', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export function createVerdictModal({ roomUI, onReplay }) {
  const backdrop = document.getElementById('modal-verdict');
  const sheet = document.getElementById('verdict-sheet');
  const submeta = document.getElementById('verdict-submeta');
  const stamp = document.getElementById('verdict-stamp');
  const stampText = document.getElementById('verdict-stamp-text');
  const headline = document.getElementById('verdict-headline');
  const percentEl = document.getElementById('verdict-percent');
  const progressbar = document.getElementById('verdict-progressbar');
  const meterFill = document.getElementById('verdict-meter-fill');
  const reasoningEl = document.getElementById('verdict-reasoning');
  const evidenceSection = document.getElementById('verdict-evidence-section');
  const evidenceList = document.getElementById('verdict-evidence-list');
  const unlockBanner = document.getElementById('verdict-unlock-banner');
  const btnSite = document.getElementById('btn-verdict-site');
  const btnReplay = document.getElementById('btn-verdict-replay');

  let meterRaf = null;

  function cancelMeterAnim() {
    if (meterRaf !== null) {
      cancelAnimationFrame(meterRaf);
      meterRaf = null;
    }
  }

  function animateMeter(targetPercent) {
    cancelMeterAnim();
    const clamped = Math.max(0, Math.min(100, Math.round(Number(targetPercent) || 0)));

    meterFill.classList.remove('is-low', 'is-mid', 'is-high');
    if (clamped >= 65) meterFill.classList.add('is-high');
    else if (clamped <= 35) meterFill.classList.add('is-low');
    else meterFill.classList.add('is-mid');

    if (prefersReducedMotion()) {
      meterFill.style.width = `${clamped}%`;
      percentEl.textContent = `${clamped}%`;
      progressbar.setAttribute('aria-valuenow', String(clamped));
      return Promise.resolve();
    }

    meterFill.style.width = '0%';
    percentEl.textContent = '0%';
    progressbar.setAttribute('aria-valuenow', '0');

    return new Promise((resolve) => {
      const duration = 1100;
      const start = performance.now();

      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        // Ease-out cubic
        const eased = 1 - Math.pow(1 - t, 3);
        const current = Math.round(eased * clamped);
        meterFill.style.width = `${(eased * clamped).toFixed(1)}%`;
        percentEl.textContent = `${current}%`;
        progressbar.setAttribute('aria-valuenow', String(current));

        if (t < 1) {
          meterRaf = requestAnimationFrame(tick);
        } else {
          meterRaf = null;
          resolve();
        }
      };

      meterRaf = requestAnimationFrame(tick);
    });
  }

  function renderEvidence(evidence) {
    evidenceList.innerHTML = '';
    const items = Array.isArray(evidence) ? evidence : [];
    evidenceSection.hidden = items.length === 0;

    items.forEach((item, idx) => {
      const li = document.createElement('li');
      li.className = `evidence-item is-${item.source === 'telemetry' ? 'telemetry' : 'conversation'}`;
      li.style.animationDelay = `${idx * 90}ms`;

      const icon = document.createElement('span');
      icon.className = 'evidence-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = item.source === 'telemetry' ? '📡' : '💬';

      const textWrap = document.createElement('div');
      textWrap.className = 'evidence-content';

      const sourceTag = document.createElement('span');
      sourceTag.className = 'evidence-source';
      sourceTag.textContent = item.source === 'telemetry' ? 'Télémétrie' : 'Conversation';

      const text = document.createElement('span');
      text.className = 'evidence-text';
      text.textContent = item.text;

      textWrap.append(sourceTag, text);
      li.append(icon, textWrap);
      evidenceList.appendChild(li);
    });
  }

  async function reveal(verdict, { turns, difficulty, mode, justUnlockedHard, signal }) {
    // 1. Animation de réflexion (~2s) avant d'ouvrir la feuille jaune
    roomUI.setVerdictThinking(true);
    try {
      await sleep(prefersReducedMotion() ? 450 : 2000, signal);
    } catch (err) {
      roomUI.setVerdictThinking(false);
      throw err;
    }
    roomUI.setVerdictThinking(false);

    // 2. Remplissage de la feuille jaune
    const labelKey = STAMP_CONFIG[verdict.label] ? verdict.label : 'UNSURE';
    const stampCfg = STAMP_CONFIG[labelKey];

    const modeTag = mode === 'lawyer' ? 'Mode Avocat IA' : `Mode ${DIFF_FR[difficulty] || difficulty}`;
    const turnText = `${turns} réponse${turns > 1 ? 's' : ''}`;
    submeta.textContent = `${modeTag} · ${turnText}`;

    headline.textContent = verdict.headline || 'Affaire classée.';
    reasoningEl.textContent = verdict.reasoning || '';
    renderEvidence(verdict.evidence);

    unlockBanner.hidden = !justUnlockedHard;
    btnSite.href = state.config.mainSiteUrl || '/';

    // Prépare le tampon caché jusqu'à la fin de la barre de progression
    stamp.className = `verdict-stamp ${stampCfg.className}`;
    stampText.textContent = stampCfg.text;

    sheet.classList.remove('is-revealed');
    backdrop.hidden = false;
    void sheet.offsetWidth;
    sheet.classList.add('is-revealed');

    // 3. Barre de % animée puis chute du tampon
    await animateMeter(verdict.humanity);
    stamp.classList.add('is-stamped');
    btnSite.focus();
  }

  function close() {
    cancelMeterAnim();
    backdrop.hidden = true;
    sheet.classList.remove('is-revealed');
    stamp.classList.remove('is-stamped');
  }

  btnReplay.addEventListener('click', () => {
    close();
    if (typeof onReplay === 'function') {
      onReplay();
    }
  });

  return { reveal, close };
}
