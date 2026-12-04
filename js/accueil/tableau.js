/**
 * Tableau de bord et registre des salles sur la page d'accueil (index.html).
 * Chargé après salles.js, progression.js et magasin.js.
 */
const TableauAccueil = (() => {
  const $ = (id) => document.getElementById(id);

  const ETATS = {
    resolue: { texte: 'Résolue', classe: 'bg-stampGreen text-white', bouton: 'Revoir' },
    encours: { texte: 'En cours', classe: 'bg-stampAmber', bouton: 'Reprendre' },
    ouverte: { texte: 'À ouvrir', classe: 'bg-white', bouton: 'Résoudre' },
    verrouillee: { texte: 'Verrouillée', classe: 'bg-paperDark text-zinc-600', bouton: null },
  };

  const nomCourt = (salle) => salle.title.replace(/^Salle \d+ : /, '');

  function lireSalles() {
    return SALLES.map((salle, index) => {
      const suivi = Progression.lire(salle.id);
      let etat = 'ouverte';
      if (!Progression.estOuverte(index)) etat = 'verrouillee';
      else if (suivi.resolue) etat = 'resolue';
      else if (suivi.commencee) etat = 'encours';
      return { salle, suivi, etat, temps: suivi.meilleurMs ?? suivi.tempsMs };
    });
  }

  const prochaine = (salles) => salles.findIndex((s) => s.etat === 'encours' || s.etat === 'ouverte');

  const mesure = (nom, valeur, detail = '') => `
    <div class="font-mono">
      <span class="block text-[10px] font-bold uppercase text-zinc-600">${nom}</span>
      <span class="text-lg font-bold">${valeur}</span>
      ${detail ? `<span class="block text-[11px]">${detail}</span>` : ''}
    </div>`;

  function ligne({ salle, suivi, etat, temps }) {
    const { texte, classe, bouton } = ETATS[etat];
    const titre = nomCourt(salle);
    const visitee = suivi.commencee;
    const details = [];
    if (suivi.resolue && !suivi.essaiResolu) {
      details.push(`Nouvel essai : ${Progression.format(suivi.tempsMs)}`);
    }

    const action = bouton
      ? `<a href="salle.html?salle=${salle.number}" aria-label="${bouton} : salle ${salle.number}" class="block w-full text-center px-3 py-2 font-mono text-xs font-bold uppercase bg-white border-2 border-black shadow-brutalSm hover:bg-stampAmber transition">${bouton} →</a>`
      : `<span class="block w-full text-center px-3 py-2 font-mono text-xs uppercase text-zinc-600 border-2 border-dashed border-black/40">Résolvez la salle précédente</span>`;

    return `
      <li class="border-2 border-black p-4 flex flex-wrap items-center gap-x-5 gap-y-3 md:grid md:grid-cols-[minmax(0,1fr)_7.5rem_6.5rem_4.5rem_9.5rem] ${etat === 'verrouillee' ? 'bg-paper' : 'bg-white shadow-brutalSm'}">
        <div class="flex items-center gap-4 w-full md:w-auto">
          <span class="font-display text-3xl">${salle.number}</span>
          <div class="min-w-0">
            <h3 class="font-display text-base uppercase leading-snug">${titre}</h3>
            <p class="font-mono text-[11px] uppercase text-zinc-600">${salle.era}</p>
          </div>
        </div>
        <span class="justify-self-start px-2 py-0.5 -rotate-2 border-2 border-black font-mono text-xs font-bold uppercase ${classe}">${texte}</span>
        ${mesure('Temps', visitee ? Progression.format(temps) : '—', details.join(''))}
        ${mesure('Erreurs', visitee ? suivi.erreurs : '—', suivi.indiceVu ? 'indice lu' : '')}
        <div class="w-full md:w-auto">${action}</div>
      </li>`;
  }

  function boutonContinuer(salles) {
    const i = prochaine(salles);
    if (i < 0) return { texte: 'Revoir la salle 01 →', numero: '01' };
    const { number } = salles[i].salle;
    let texte = `Résoudre l'énigme ${number} →`;
    if (salles[i].etat === 'encours') texte = `Reprendre l'énigme ${number} →`;
    else if (number === '01') texte = 'Commencer par l\'énigme 01 →';
    return { texte, numero: number };
  }

  function afficher(salles = lireSalles()) {
    const resolues = salles.filter((s) => s.suivi.resolue).length;
    const termine = resolues === salles.length;

    $('titre-accueil').textContent = termine ? 'La mémoire est sauvée' : 'Votre expédition';
    $('total-salles').textContent = `${resolues} / ${salles.length}`;
    $('total-temps').textContent = Progression.format(
      salles.reduce((somme, s) => somme + Math.floor(s.temps / 1000) * 1000, 0),
    );
    $('total-erreurs').textContent = salles.reduce((somme, s) => somme + s.suivi.erreurs, 0);
    $('barre-progression').style.width = `${(resolues / salles.length) * 100}%`;

    const { texte, numero } = boutonContinuer(salles);
    $('bouton-continuer').textContent = texte;
    $('bouton-continuer').href = `salle.html?salle=${numero}`;
    $('registre').innerHTML = salles.map(ligne).join('');

    document.querySelectorAll('[data-solde]').forEach((zone) => { zone.textContent = Magasin.solde(); });
    return salles;
  }

  return { ETATS, nomCourt, lireSalles, prochaine, afficher };
})();
