/**
 * Jeu N° 02 : Le Disque des lots (roue de fortune).
 * Délègue les tirages (y compris les relances gratuites) à GamblingService.
 */
const JeuRoue = (() => {
  function init() {
    const $ = (id) => document.getElementById(id);
    const canvas = $('wheel-canvas');
    const btn = $('btn-wheel');
    const statutEl = $('roue-statut');
    if (!canvas || !btn) return;

    const { SECTEURS_ROUE } = GamblingService;
    let wheelAngle = 0;

    function drawWheel() {
      const ctx = canvas.getContext('2d');
      const cx = canvas.width / 2;
      const r = cx - 6;
      const arc = (2 * Math.PI) / SECTEURS_ROUE.length;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      SECTEURS_ROUE.forEach((sec, i) => {
        const start = -Math.PI / 2 - arc / 2 + i * arc;
        const end = start + arc;

        ctx.beginPath();
        ctx.moveTo(cx, cx);
        ctx.arc(cx, cx, r, start, end);
        ctx.closePath();
        ctx.fillStyle = sec.color;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#111111';
        ctx.stroke();

        ctx.save();
        ctx.translate(cx, cx);
        ctx.rotate(start + arc / 2);
        ctx.textAlign = 'right';
        ctx.fillStyle = sec.textColor;
        ctx.font = "700 12.5px 'Space Mono', monospace";
        ctx.fillText(sec.label, r - 14, 4);
        ctx.restore();
      });

      ctx.beginPath();
      ctx.arc(cx, cx, 22, 0, Math.PI * 2);
      ctx.fillStyle = '#e8e2d5';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#111111';
      ctx.stroke();
    }

    function jouerEtapes(etapes, k, onFin) {
      const etape = etapes[k];
      if (!etape) return onFin();

      const sliceDeg = 360 / SECTEURS_ROUE.length;
      const target = (360 - ((etape.index * sliceDeg) % 360)) % 360;
      const current = ((wheelAngle % 360) + 360) % 360;

      wheelAngle += ((target - current + 360) % 360) + 360 * 5;
      canvas.style.transform = `rotate(${wheelAngle}deg)`;
      if (statutEl) statutEl.textContent = 'ROTATION EN COURS...';

      setTimeout(() => {
        if (statutEl) statutEl.textContent = etape.statut;
        if (etape.relance && k + 1 < etapes.length) {
          setTimeout(() => jouerEtapes(etapes, k + 1, onFin), 600);
        } else {
          onFin();
        }
      }, 2450);
    }

    drawWheel();

    btn.addEventListener('click', async () => {
      const resultat = await GamblingService.jouerRoue();
      if (!resultat.ok) {
        if (resultat.erreur && statutEl) statutEl.textContent = resultat.erreur.toUpperCase();
        return;
      }

      jouerEtapes(resultat.etapes, 0, () => {
        GamblingService.terminerTirage({
          delta: resultat.deltaFinal ?? 0,
          soldeFinal: resultat.soldeFinal,
        });
      });
    });
  }

  return { init };
})();
