/**
 * Point d'entrée de l'accueil (index.html) : relie TableauAccueil et GalerieAccueil.
 */
Magasin.pret.then(() => {
  const $ = (id) => document.getElementById(id);
  const galerie = GalerieAccueil.creer();

  function afficher() {
    const salles = TableauAccueil.afficher();
    galerie.rafraichir(salles);
  }

  $('btn-reset').addEventListener('click', () => {
    const question = Magasin.enLigne()
      ? 'Effacer les temps et la progression de ce navigateur ? Les salles terminées, les bons et les cartes de votre compte sont conservés.'
      : 'Effacer la progression, les temps, les bons et le classeur ?';
    if (!window.confirm(question)) return;
    Progression.reinitialiser();
    galerie.reinitialiser();
    afficher();
    galerie.montrer({ voulu: 'tour' });
    // En ligne, le compte fait foi : salles terminées, bons et cartes reviennent du serveur.
    Magasin.synchroniser().then((maj) => { if (maj) afficher(); });
  });

  window.addEventListener('hashchange', () => galerie.montrer(galerie.lireAdresse()));
  window.addEventListener('pageshow', (evenement) => {
    if (!evenement.persisted) return;
    galerie.refermer();
    afficher();
  });
  window.addEventListener('storage', afficher);

  afficher();
  galerie.montrer(galerie.lireAdresse() ?? { voulu: 'tour' });
});
