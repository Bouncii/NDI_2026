/**
 * Jeu N° 03 : Le Cylindre 0–36 (roulette).
 * Délègue le tirage et le calcul des gains à GamblingService.
 */
const JeuCylindre = (() => {
  function init() {
    const $ = (id) => document.getElementById(id);
    const canvas = $('roulette-canvas');
    const grille = $('grille-numeros');
    const btn = $('btn-roulette');
    const miseInput = $('mise-roulette');
    const statutEl = $('roulette-statut');
    if (!canvas || !grille || !btn) return;

    const { CYLINDRE, couleurRoulette } = GamblingService;
    let pari = { type: 'rouge', valeur: 'rouge' };
    let ballAngle = 0;

    const fillOf = (c) => (c === 'vert' ? '#2f5d3a' : c === 'rouge' ? '#d92b1e' : '#111111');

    function drawCylindre() {
      const ctx = canvas.getContext('2d');
      const cx = canvas.width / 2;
      const rOut = cx - 3;
      const rIn = rOut - 34;
      const arc = (2 * Math.PI) / CYLINDRE.length;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      CYLINDRE.forEach((num, i) => {
        const start = -Math.PI / 2 - arc / 2 + i * arc;
        const end = start + arc;

        ctx.beginPath();
        ctx.moveTo(cx, cx);
        ctx.arc(cx, cx, rOut, start, end);
        ctx.arc(cx, cx, rIn, end, start, true);
        ctx.closePath();
        ctx.fillStyle = fillOf(couleurRoulette(num));
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = '#e8e2d5';
        ctx.stroke();

        ctx.save();
        ctx.translate(cx, cx);
        ctx.rotate(start + arc / 2);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff8f5';
        ctx.font = "700 9px 'Space Mono', monospace";
        ctx.fillText(String(num), rOut - 12, 3);
        ctx.restore();
      });

      ctx.beginPath();
      ctx.arc(cx, cx, rIn, 0, Math.PI * 2);
      ctx.fillStyle = '#dcd4c3';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#111111';
      ctx.stroke();
    }

    function syncSelection() {
      document.querySelectorAll('.btn-pari').forEach((b) => b.classList.toggle('actif', pari.type === b.dataset.pari));
      document.querySelectorAll('.btn-num').forEach((b) => b.classList.toggle('actif', pari.type === 'numero' && Number(b.dataset.num) === pari.valeur));
      if (statutEl) {
        statutEl.textContent = `PARI ACTIF : ${pari.type === 'numero' ? `NUMÉRO ${pari.valeur}` : pari.valeur.toUpperCase()}`;
      }
    }

    function initGrille() {
      if (grille.dataset.ready) return;
      grille.dataset.ready = '1';

      const frag = document.createDocumentFragment();
      const zero = document.createElement('button');
      zero.type = 'button';
      zero.className = 'btn-num zero';
      zero.dataset.num = '0';
      zero.textContent = '0 (VERT)';
      frag.appendChild(zero);

      for (let n = 1; n <= 36; n += 1) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `btn-num ${couleurRoulette(n)}`;
        b.dataset.num = String(n);
        b.textContent = String(n);
        frag.appendChild(b);
      }
      grille.appendChild(frag);

      grille.addEventListener('click', (e) => {
        const bouton = e.target.closest('.btn-num');
        if (!bouton || GamblingService.estOccupe()) return;
        pari = { type: 'numero', valeur: Number(bouton.dataset.num) };
        syncSelection();
      });

      document.querySelectorAll('.btn-pari').forEach((bouton) => {
        bouton.addEventListener('click', () => {
          if (GamblingService.estOccupe()) return;
          pari = { type: bouton.dataset.pari, valeur: bouton.dataset.pari };
          syncSelection();
        });
      });

      syncSelection();
    }

    async function lancer(onFinish) {
      const resultat = await GamblingService.jouerCylindre(pari, miseInput?.value);
      if (!resultat.ok) {
        if (resultat.erreur && statutEl) statutEl.textContent = resultat.erreur.toUpperCase();
        return;
      }

      if (statutEl) statutEl.textContent = 'LA BILLE TOURNE (0–36)...';
      if ($('bille-num')) $('bille-num').textContent = '…';

      const idx = CYLINDRE.indexOf(resultat.numero);
      const sliceDeg = 360 / CYLINDRE.length;
      const targetDeg = (idx * sliceDeg) % 360;
      const currentMod = ((ballAngle % 360) + 360) % 360;

      ballAngle += ((targetDeg - currentMod + 360) % 360) + 360 * 5;
      if ($('bille-orbite')) $('bille-orbite').style.transform = `rotate(${ballAngle}deg)`;

      setTimeout(() => {
        if ($('bille-num')) $('bille-num').textContent = String(resultat.numero);
        if (statutEl) statutEl.textContent = resultat.statut;
        GamblingService.terminerTirage({
          delta: resultat.gain ?? 0,
          soldeFinal: resultat.soldeFinal,
        });
        if (typeof onFinish === 'function') onFinish(resultat);
      }, 2250);
    }

    drawCylindre();
    initGrille();
    btn.addEventListener('click', () => lancer());
    miseInput?.addEventListener('input', () => GamblingService.notifier());

    return lancer;
  }

  return { init };
})();
