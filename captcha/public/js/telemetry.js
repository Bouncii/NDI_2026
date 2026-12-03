/**
 * Collecteur de télémétrie comportementale par tour.
 * Champs collectés (conformes à CONTRACT.md) :
 * - typingMs, thinkMs, charsTyped, cps, backspaces, pastes, pastedChars,
 *   tabSwitches, hiddenMs, mouseMoves (throttlé à 100ms), mouseDistancePx.
 */

const MOUSE_THROTTLE_MS = 100;

export function createTelemetryCollector(inputEl) {
  let active = false;
  let questionShownAt = 0;
  let firstKeyAt = null;
  let charsTyped = 0;
  let backspaces = 0;
  let pastes = 0;
  let pastedChars = 0;
  let tabSwitches = 0;
  let hiddenMs = 0;
  let hiddenSince = null;
  let mouseMoves = 0;
  let mouseDistancePx = 0;
  let lastMouseTs = 0;
  let lastMouseX = null;
  let lastMouseY = null;

  function resetMetrics() {
    questionShownAt = performance.now();
    firstKeyAt = null;
    charsTyped = 0;
    backspaces = 0;
    pastes = 0;
    pastedChars = 0;
    tabSwitches = 0;
    hiddenMs = 0;
    hiddenSince = document.hidden ? performance.now() : null;
    mouseMoves = 0;
    mouseDistancePx = 0;
    lastMouseTs = 0;
    lastMouseX = null;
    lastMouseY = null;
  }

  function markFirstInput(now) {
    if (firstKeyAt === null) {
      firstKeyAt = now;
    }
  }

  function onKeyDown(e) {
    if (!active) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const now = performance.now();
    if (e.key === 'Backspace' || e.key === 'Delete') {
      markFirstInput(now);
      backspaces += 1;
      return;
    }

    if (e.key.length === 1) {
      markFirstInput(now);
      charsTyped += 1;
    }
  }

  function onPaste(e) {
    if (!active) return;
    const now = performance.now();
    markFirstInput(now);
    pastes += 1;
    const text = e.clipboardData ? e.clipboardData.getData('text') : '';
    pastedChars += text.length;
  }

  function onVisibilityChange() {
    if (!active) return;
    const now = performance.now();
    if (document.hidden) {
      tabSwitches += 1;
      hiddenSince = now;
    } else if (hiddenSince !== null) {
      hiddenMs += Math.max(0, now - hiddenSince);
      hiddenSince = null;
    }
  }

  function onMouseMove(e) {
    if (!active) return;
    const now = performance.now();
    if (now - lastMouseTs < MOUSE_THROTTLE_MS) return;
    lastMouseTs = now;
    mouseMoves += 1;
    if (lastMouseX !== null && lastMouseY !== null) {
      const dx = e.clientX - lastMouseX;
      const dy = e.clientY - lastMouseY;
      mouseDistancePx += Math.hypot(dx, dy);
    }
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
  }

  function attach() {
    inputEl.addEventListener('keydown', onKeyDown);
    inputEl.addEventListener('paste', onPaste);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
  }

  function detach() {
    inputEl.removeEventListener('keydown', onKeyDown);
    inputEl.removeEventListener('paste', onPaste);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('mousemove', onMouseMove);
  }

  function startTurn() {
    resetMetrics();
    active = true;
  }

  function stop() {
    active = false;
  }

  /**
   * Renvoie un instantané conforme à TurnTelemetry sans réinitialiser
   * (utile en cas d'erreur API où le joueur peut réessayer sans perdre son tour).
   */
  function snapshot(finalText = '') {
    const now = performance.now();
    const totalHidden =
      hiddenMs + (hiddenSince !== null ? Math.max(0, now - hiddenSince) : 0);

    const thinkMs =
      firstKeyAt !== null
        ? Math.max(0, Math.round(firstKeyAt - questionShownAt))
        : Math.max(0, Math.round(now - questionShownAt));

    const typingMs =
      firstKeyAt !== null ? Math.max(0, Math.round(now - firstKeyAt)) : 0;

    const effectiveChars = Math.max(charsTyped, finalText.trim().length);
    const cps =
      typingMs > 0
        ? Number(((effectiveChars * 1000) / typingMs).toFixed(2))
        : 0;

    return {
      typingMs,
      thinkMs,
      charsTyped,
      cps,
      backspaces,
      pastes,
      pastedChars,
      tabSwitches,
      hiddenMs: Math.round(totalHidden),
      mouseMoves,
      mouseDistancePx: Math.round(mouseDistancePx),
    };
  }

  attach();

  return {
    startTurn,
    stop,
    snapshot,
    destroy: detach,
  };
}
