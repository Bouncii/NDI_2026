/**
 * Point d'entrée de l'accueil (index.html) : relie TableauAccueil et GalerieAccueil.
 */
Contenu.pret.then(() => {
  const $ = (id) => document.getElementById(id);
  const galerie = GalerieAccueil.creer();

  function afficher() {
    const salles = TableauAccueil.afficher();
    galerie.rafraichir(salles);
  }

  $('btn-reset').addEventListener('click', () => {
    if (!window.confirm('Effacer la progression, les temps, les bons et le classeur ?')) return;
    Progression.reinitialiser();
    galerie.reinitialiser();
    afficher();
    galerie.montrer({ voulu: 'tour' });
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
