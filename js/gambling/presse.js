/**
 * Jeu N° 01 : La Presse à reliques (machine à 3 rouleaux).
 * Délègue le tirage et les gains à GamblingService.
 */
const JeuPresse = (() => {
  function init() {
    const $ = (id) => document.getElementById(id);
    const rouleaux = [$('r0'), $('r1'), $('r2')];
    const btn = $('btn-slot');
    const statutEl = $('presse-statut');
    const legende = $('legende-symboles');
    if (!btn || rouleaux.some((r) => !r)) return;

    const { SYMBOLES, randInt } = GamblingService;

    const setRouleau = (el, sym) => {
      el.querySelector('.sym-art').innerHTML = sym.svg;
      el.querySelector('.sym-nom').textContent = sym.nom;
    };

    if (legende) {
      legende.innerHTML = SYMBOLES.map((s) => `
        <div class="badge-sym">
          <span class="badge-sym-gauche">${s.svg}<span>${s.nom}</span></span>
          <span class="badge-sym-cote">x3:+${s.triple}</span>
        </div>
      `).join('');
    }

    setRouleau(rouleaux[0], SYMBOLES[0]);
    setRouleau(rouleaux[1], SYMBOLES[1]);
    setRouleau(rouleaux[2], SYMBOLES[3]);

    btn.addEventListener('click', async () => {
      const resultat = await GamblingService.jouerPresse();
      if (!resultat.ok) {
        if (resultat.erreur && statutEl) statutEl.textContent = resultat.erreur.toUpperCase();
        return;
      }

      rouleaux.forEach((r) => r.classList.remove('win'));
      if (statutEl) statutEl.textContent = 'FRAPPE EN COURS...';

      const timer = setInterval(() => {
        rouleaux.forEach((r) => setRouleau(r, SYMBOLES[randInt(0, SYMBOLES.length - 1)]));
      }, 65);

      setTimeout(() => {
        clearInterval(timer);
        resultat.indices.forEach((idx, i) => setRouleau(rouleaux[i], SYMBOLES[idx]));
        if (resultat.win) rouleaux.forEach((r) => r.classList.add('win'));
        if (statutEl) statutEl.textContent = resultat.statut;
        GamblingService.terminerTirage({
          delta: resultat.gain ?? 0,
          soldeFinal: resultat.soldeFinal,
        });
      }, 650);
    });
  }

  return { init };
})();
