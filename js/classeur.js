/**
 * Le classeur (classeur.html) : une page par étage, quatre pochettes par page.
 * Les cartes achetées s'y rangent avec leur année et leur description.
 */
const Classeur = (() => {
  const echapper = (texte) => String(texte ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  function pochette(carte, rang) {
    if (carte.possedee) {
      const meta = [carte.ref, carte.categorie].filter(Boolean).map(echapper).join(' • ');
      return `
        <li class="carte-pochette">
          <span class="pochette-annee">${echapper(carte.annee)}</span>
          <h3 class="carte-titre-etal">${echapper(carte.titre)}</h3>
          <p class="pochette-description">${echapper(carte.description)}</p>
          <p class="pochette-meta">${meta}</p>
        </li>`;
    }

    const index = SALLES.findIndex((s) => s.number === carte.salle);
    let lien = `<span class="pochette-vide-label">Énigme ${echapper(carte.salle)} verrouillée</span>`;
    if (carte.enVente) {
      lien = '<a href="boutique.html" class="pochette-vide-lien">En vente à la boutique ↗</a>';
    } else if (index >= 0 && Progression.estOuverte(index)) {
      lien = `<a href="salle.html?salle=${echapper(carte.salle)}" class="pochette-vide-lien">Résoudre l'énigme ${echapper(carte.salle)} →</a>`;
    }

    return `
      <li class="pochette-vide">
        <span class="pochette-vide-symbole" aria-hidden="true">?</span>
        <span class="pochette-vide-label">Pochette ${rang} vide</span>
        ${lien}
      </li>`;
  }

  function page(salle, cartes) {
    const rangees = cartes.filter((c) => c.possedee).length;
    return `
      <section aria-labelledby="page-${salle.number}" class="rayon-bloc">
        <div class="rayon-entete">
          <h2 id="page-${salle.number}">Étage ${salle.number} · ${echapper(salle.era)}</h2>
          <span>${rangees} / ${cartes.length}</span>
        </div>
        <ol class="grille-cartes">
          ${cartes.map((carte, k) => pochette(carte, k + 1)).join('')}
        </ol>
      </section>`;
  }

  function afficher(zone, cartes) {
    zone.innerHTML = SALLES
      .map((salle) => ({ salle, siennes: cartes.filter((c) => c.salle === salle.number) }))
      .filter(({ siennes }) => siennes.length)
      .map(({ salle, siennes }) => page(salle, siennes))
      .join('');
  }

  if (document.body?.dataset.page === 'classeur') {
    Magasin.pret.then(() => {
      const $ = (id) => document.getElementById(id);
      const jeux = window.MUSEE_CONFIG?.pages?.jeux ?? 'gambling.html';

      const rafraichir = () => {
        Navigation.appliquerLiens({ jeu: $('lien-retour-jeu'), enigme: $('lien-retour-enigme') });
        const { solde, possedees, total } = Magasin.bilan();
        $('solde').textContent = solde;
        $('compteur-cartes').textContent = `CARTES : ${possedees} / ${total}`;
        afficher($('vue-classeur'), Magasin.cartes());
      };

      if ($('onglet-jeux')) $('onglet-jeux').href = jeux;
      window.addEventListener('pageshow', (evenement) => { if (evenement.persisted) rafraichir(); });
      window.addEventListener('storage', rafraichir);

      rafraichir();
      Magasin.synchroniser().then((maj) => { if (maj) rafraichir(); });
    });
  }

  return { afficher };
})();
