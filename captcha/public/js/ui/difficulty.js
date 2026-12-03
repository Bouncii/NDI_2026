/**
 * Modale de sélection de difficulté :
 * - Facile, Moyen (présélectionné), Difficile (verrouillé avec animation de cadenas)
 * - Bouton discret "Débloquer (Mode Jury)" pour déverrouiller immédiatement avec animation
 */

import { state, setDifficulty, unlockHardMode } from '../state.js';

export function createDifficultyModal({ onStart }) {
  const backdrop = document.getElementById('modal-difficulty');
  const cards = Array.from(backdrop.querySelectorAll('.difficulty-card'));
  const hardCard = backdrop.querySelector('[data-difficulty="hard"]');
  const hardPadlock = document.getElementById('hard-padlock');
  const hardLockHint = document.getElementById('hard-lock-hint');
  const btnJuryUnlock = document.getElementById('btn-jury-unlock');
  const btnCancel = document.getElementById('btn-diff-cancel');
  const btnStart = document.getElementById('btn-start-game');

  let selected = state.difficulty || 'medium';
  let allowCancel = false;

  function syncCards() {
    const unlocked = state.hardUnlocked;

    hardCard.classList.toggle('is-locked', !unlocked);
    hardCard.setAttribute('aria-disabled', String(!unlocked));
    hardLockHint.textContent = unlocked
      ? 'Débloqué — Paranoïa maximale activée'
      : 'Débloqué après une partie en Moyen';
    btnJuryUnlock.hidden = unlocked;

    if (selected === 'hard' && !unlocked) {
      selected = 'medium';
    }

    cards.forEach((card) => {
      const isSelected = card.dataset.difficulty === selected;
      card.classList.toggle('is-selected', isSelected);
      card.setAttribute('aria-checked', String(isSelected));
    });
  }

  function triggerShake() {
    hardCard.classList.remove('is-shaking');
    void hardCard.offsetWidth;
    hardCard.classList.add('is-shaking');
    setTimeout(() => hardCard.classList.remove('is-shaking'), 460);
  }

  function triggerUnlockAnimation() {
    hardPadlock.classList.remove('is-unlocking', 'is-unlocked');
    void hardPadlock.offsetWidth;
    hardPadlock.classList.add('is-unlocking');
    setTimeout(() => {
      hardPadlock.classList.add('is-unlocked');
      syncCards();
    }, 520);
  }

  function open({ cancellable = false } = {}) {
    allowCancel = cancellable;
    selected = state.difficulty || 'medium';
    btnCancel.hidden = !allowCancel;
    btnStart.textContent = allowCancel ? 'Relancer dans ce mode' : 'Entrer dans la salle';
    hardPadlock.classList.toggle('is-unlocked', state.hardUnlocked);
    syncCards();
    backdrop.hidden = false;
    btnStart.focus();
  }

  function close() {
    backdrop.hidden = true;
  }

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      const diff = card.dataset.difficulty;
      if (diff === 'hard' && !state.hardUnlocked) {
        triggerShake();
        return;
      }
      selected = diff;
      syncCards();
    });
  });

  btnJuryUnlock.addEventListener('click', () => {
    unlockHardMode();
    selected = 'hard';
    triggerUnlockAnimation();
    // Met à jour immédiatement la sélection visuelle pendant que le cadenas s'ouvre
    cards.forEach((card) => {
      const isSelected = card.dataset.difficulty === 'hard';
      card.classList.toggle('is-selected', isSelected);
      card.setAttribute('aria-checked', String(isSelected));
    });
    hardCard.classList.remove('is-locked');
    hardCard.setAttribute('aria-disabled', 'false');
    hardLockHint.textContent = 'Débloqué (Mode Jury)';
    btnJuryUnlock.hidden = true;
  });

  btnCancel.addEventListener('click', () => {
    if (allowCancel) close();
  });

  btnStart.addEventListener('click', () => {
    setDifficulty(selected);
    close();
    if (typeof onStart === 'function') {
      onStart(selected);
    }
  });

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop && allowCancel) {
      close();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (backdrop.hidden) return;
    if (e.key === 'Escape' && allowCancel) {
      close();
    }
  });

  return { open, close };
}
