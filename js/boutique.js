/**
 * Page boutique.html : l'étal des cartes par étage (les données viennent de js/magasin.js).
 */
Magasin.pret.then(() => {
  if (location.hash === '#classeur') {
    location.replace('classeur.html');
    return;
  }

  const $ = (id) => document.getElementById(id);
  const jeux = window.MUSEE_CONFIG?.pages?.jeux ?? 'gambling.html';

  const echapper = (texte) => String(texte ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  function article(carte, solde) {
    const manque = carte.prix - solde;
    const action = carte.possedee
      ? '<a href="classeur.html" class="lien-dans-classeur">DANS LE CLASSEUR ✓</a>'
      : `<button type="button" data-acheter="${echapper(carte.id)}" ${manque > 0 ? 'disabled' : ''} aria-label="Acheter ${echapper(carte.titre)}, ${carte.prix} bons"
          class="btn-action btn-boutique">ACHETER · ${carte.prix} BONS</button>
        ${manque > 0 ? `<p class="carte-manque">Il manque ${manque} bons</p>` : ''}`;

    return `
      <li data-carte="${echapper(carte.id)}" class="carte-article">
        <div>
          <div class="carte-haut">
            <span class="carte-ref">${echapper(carte.ref)}</span>
            <span class="carte-categorie">${echapper(carte.categorie)}</span>
          </div>
          <h3 class="carte-titre-etal">${echapper(carte.titre)}</h3>
        </div>
        <div class="carte-actions">${action}</div>
      </li>`;
  }

  // Un étage dont l'énigme n'est pas résolue : rien à montrer, juste le chemin vers la salle.
  function ferme(salle, nombre) {
    const index = SALLES.indexOf(salle);
    const chemin = Progression.estOuverte(index)
      ? `<a href="salle.html?salle=${salle.number}" class="btn-nav-retour btn-nav-boutique">RÉSOUDRE L'ÉNIGME ${salle.number} →</a>`
      : '<span class="carte-categorie">Étage fermé</span>';
    return `
      <div class="rayon-ferme">
        <p>${nombre} cartes en vente après l'énigme ${salle.number}.</p>
        ${chemin}
      </div>`;
  }

  function etal(cartes, solde) {
    const rayons = SALLES
      .map((salle) => ({ salle, siennes: cartes.filter((c) => c.salle === salle.number) }))
      .filter(({ siennes }) => siennes.length)
      .map(({ salle, siennes }) => {
        const enVente = siennes[0].enVente;
        const compteur = enVente
          ? `${siennes.filter((c) => c.possedee).length} / ${siennes.length} achetées`
          : 'Pas encore en vente';
        return `
          <section aria-labelledby="rayon-${salle.number}" class="rayon-bloc">
            <div class="rayon-entete">
              <h2 id="rayon-${salle.number}">Étage ${salle.number} · ${echapper(salle.era)}</h2>
              <span>${compteur}</span>
            </div>
            ${enVente
              ? `<ul class="grille-cartes">${siennes.map((c) => article(c, solde)).join('')}</ul>`
              : ferme(salle, siennes.length)}
          </section>`;
      }).join('');

    return `${rayons}
      <aside class="encart-jeux">
        <div>
          <h2>Il vous manque des bons ?</h2>
          <p>Résolvez des énigmes ou tentez votre chance aux tirages. Bons fictifs : aucun argent réel.</p>
        </div>
        <a href="${echapper(jeux)}" class="btn-nav-retour btn-nav-actif">OUVRIR LES TIRAGES →</a>
      </aside>`;
  }

  function afficher() {
    Navigation.appliquerLiens({ jeu: $('lien-retour-jeu'), enigme: $('lien-retour-enigme') });
    const cartes = Magasin.cartes();
    const { solde, possedees, total } = Magasin.bilan();

    $('note-page').textContent = `Les cartes sont les inventions exposées dans la tour. Elles arrivent en vente quand vous avez résolu l'énigme de leur étage, et chaque énigme résolue rapporte ${Magasin.prime} bons.`;
    $('solde').textContent = solde;
    $('compteur-cartes').textContent = `CARTES : ${possedees} / ${total}`;
    $('vue-boutique').innerHTML = etal(cartes, solde);
  }

  function annoncer(texte, reussi) {
    const zone = $('message');
    zone.textContent = texte;
    zone.className = texte
      ? `bandeau-message ${reussi ? 'ok' : 'erreur'}`
      : 'bandeau-message est-cache';
  }

  $('vue-boutique').addEventListener('click', async (evenement) => {
    const bouton = evenement.target.closest('[data-acheter]');
    if (!bouton) return;
    bouton.disabled = true;
    const id = bouton.dataset.acheter;
    const resultat = await Magasin.acheter(id);
    afficher();
    annoncer(resultat.message, resultat.ok);
    document.querySelector(`[data-carte="${CSS.escape(id)}"] a`)?.focus({ preventScroll: true });
  });

  if ($('onglet-jeux')) $('onglet-jeux').href = jeux;
  window.addEventListener('pageshow', (evenement) => { if (evenement.persisted) afficher(); });
  window.addEventListener('storage', afficher);

  afficher();
  Magasin.synchroniser().then((maj) => { if (maj) afficher(); });
});
