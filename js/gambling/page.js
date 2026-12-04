/**
 * Point d'entrée de la page gambling.html : liens de retour, synchronisation du solde
 * et initialisation des trois postes de tirage.
 */
(() => {
  const $ = (id) => document.getElementById(id);

  function updateUI({ solde, occupe }) {
    const miseCyl = Math.max(1, Math.floor(Number($('mise-roulette')?.value) || 0));
    if ($('solde')) $('solde').textContent = solde;
    if ($('btn-slot')) $('btn-slot').disabled = occupe || solde < GamblingService.MISE_PRESSE;
    if ($('btn-wheel')) $('btn-wheel').disabled = occupe || solde < GamblingService.MISE_ROUE;
    if ($('btn-roulette')) $('btn-roulette').disabled = occupe || solde < miseCyl;
  }

  function rafraichirPage() {
    if (typeof Navigation !== 'undefined') {
      Navigation.appliquerLiens({ jeu: $('lien-retour-jeu'), enigme: $('lien-retour-enigme') });
    }
    GamblingService.notifier();
  }

  GamblingService.onChange(updateUI);

  JeuPresse.init();
  JeuRoue.init();
  JeuCylindre.init();

  // Retour arrière du navigateur ou bons gagnés dans un autre onglet.
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    if (GamblingService.estOccupe()) {
      location.reload();
      return;
    }
    rafraichirPage();
    Magasin.synchroniser().then((maj) => { if (maj && !GamblingService.estOccupe()) rafraichirPage(); });
  });
  window.addEventListener('storage', () => { if (!GamblingService.estOccupe()) rafraichirPage(); });

  // Solde du compte lu en base avant d'ouvrir les postes.
  GamblingService.definirOccupe(true);
  Magasin.pret.then(() => {
    GamblingService.definirOccupe(false);
    rafraichirPage();
  });
})();
