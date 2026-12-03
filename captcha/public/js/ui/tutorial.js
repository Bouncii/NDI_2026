/**
 * Modale tutoriel par slides :
 * - Affichée automatiquement au 1er lancement (localStorage)
 * - Réouvrable à tout moment via le bouton `?` en haut à droite
 */

import { markTutorialSeen } from '../state.js';

export function createTutorialModal({ onClose } = {}) {
  const backdrop = document.getElementById('modal-tutorial');
  const slides = Array.from(backdrop.querySelectorAll('.tutorial-slide'));
  const dots = Array.from(backdrop.querySelectorAll('.tutorial-dots .dot'));
  const btnPrev = document.getElementById('btn-tuto-prev');
  const btnNext = document.getElementById('btn-tuto-next');
  const btnSkip = document.getElementById('btn-tuto-skip');

  let index = 0;
  let currentOnClose = onClose || null;

  function render() {
    slides.forEach((el, i) => {
      el.classList.toggle('is-active', i === index);
      el.hidden = i !== index;
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === index);
      dot.setAttribute('aria-selected', String(i === index));
    });

    btnPrev.disabled = index === 0;
    btnNext.textContent = index === slides.length - 1 ? 'C’est compris' : 'Suivant';
  }

  function open(customOnClose) {
    if (typeof customOnClose === 'function') {
      currentOnClose = customOnClose;
    } else if (customOnClose === null) {
      currentOnClose = null;
    }
    index = 0;
    render();
    backdrop.hidden = false;
    btnNext.focus();
  }

  function close() {
    if (backdrop.hidden) return;
    backdrop.hidden = true;
    markTutorialSeen();
    const cb = currentOnClose;
    currentOnClose = null;
    if (typeof cb === 'function') cb();
  }

  btnPrev.addEventListener('click', () => {
    if (index > 0) {
      index -= 1;
      render();
    }
  });

  btnNext.addEventListener('click', () => {
    if (index < slides.length - 1) {
      index += 1;
      render();
    } else {
      close();
    }
  });

  btnSkip.addEventListener('click', close);

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const target = Number(dot.dataset.goto);
      if (Number.isInteger(target) && target >= 0 && target < slides.length) {
        index = target;
        render();
      }
    });
  });

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  document.addEventListener('keydown', (e) => {
    if (backdrop.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight' && index < slides.length - 1) {
      index += 1;
      render();
    }
    if (e.key === 'ArrowLeft' && index > 0) {
      index -= 1;
      render();
    }
  });

  return { open, close };
}
