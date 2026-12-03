/**
 * Modale de sélection de difficulté :
 * - Facile, Moyen (présélectionné), Difficile — tous accessibles directement.
 */

import { state, setDifficulty } from '../state.js';

export function createDifficultyModal({ onStart }) {
  const backdrop = document.getElementById('modal-difficulty');
  const cards = Array.from(backdrop.querySelectorAll('.difficulty-card'));
  const btnCancel = document.getElementById('btn-diff-cancel');
  const btnStart = document.getElementById('btn-start-game');

  let selected = state.difficulty || 'medium';
  let allowCancel = false;

  function syncCards() {
    cards.forEach((card) => {
      const isSelected = card.dataset.difficulty === selected;
      card.classList.toggle('is-selected', isSelected);
      card.setAttribute('aria-checked', String(isSelected));
    });
  }

  function open({ cancellable = false } = {}) {
    allowCancel = cancellable;
    selected = state.difficulty || 'medium';
    btnCancel.hidden = !allowCancel;
    btnStart.textContent = allowCancel ? 'Relancer dans ce mode' : 'Entrer dans la salle';
    syncCards();
    backdrop.hidden = false;
    btnStart.focus();
  }

  function close() {
    backdrop.hidden = true;
  }

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      selected = card.dataset.difficulty;
      syncCards();
    });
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
