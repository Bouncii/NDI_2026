/**
 * Page d'une salle (salle.html?salle=01 à 05) : chrono, affichage et digicode.
 */
Contenu.pret.then(() => {
  const $ = (id) => document.getElementById(id);
  const numero = (new URLSearchParams(location.search).get('salle') ?? '').padStart(2, '0');
  const index = SALLES.findIndex((s) => s.number === numero);

  // On revient au modèle d'accueil d'où l'on vient : le couloir, ou la salle ouverte.
  let accueil = 'index.html';
  try {
    if (sessionStorage.getItem('museum_2046_accueil') === 'index-ouvert.html') accueil = 'index-ouvert.html';
  } catch (_err) {
    // Sans stockage : le modèle par défaut.
  }

  // Adresse inconnue ou salle pas encore ouverte : retour à l'accueil.
  if (index < 0 || !Progression.estOuverte(index)) {
    location.replace(accueil);
    return;
  }

  const salle = SALLES[index];
  const suivante = SALLES[index + 1];
  let saisie = [];
  let surligner = false;
  let indiceOuvert = false;
  let verification = false;

  // Dans toutes les salles, l'énigme se lit en réglant une vue 3D.
  // Salle 05 : un souvenir et une année à la fois, au lieu d'un seul code.
  const parSouvenirs = salle.mecanique === 'souvenirs';
  const mouvementReduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let choisi = 0;
  let sans3d = false;
  const enClair = new Set(); // énigmes demandées en texte par qui ne peut pas lire la vue 3D
  let scene = null;
  let passage = null; // minuterie : laisser voir un souvenir sauvé avant de passer au suivant
  // Arrivée depuis une pièce exposée (#piece-3) : sa fiche est mise en avant. -1 : aucune.
  const pieceVisee = Number(location.hash.match(/^#piece-([1-4])$/)?.[1] ?? 0) - 1;

  function retablis() {
    const suivi = Progression.lire(salle.id);
    return salle.inventions.map((_inv, i) => suivi.essaiResolu || suivi.souvenirs.includes(i));
  }

  // Un texte caché dans la 3D n'est écrit sur la page qu'une fois trouvé, si la 3D est hors jeu,
  // ou à la demande.
  const enTexte = (i, sauves) => sans3d || sauves[i] || enClair.has(i);
  // Salles 01 à 04 : l'énigme est-elle écrite en clair ?
  const enigmeEnClair = () => enTexte(0, [Progression.lire(salle.id).essaiResolu]);

  // Interroge le back end s'il est configuré (config.js), sinon vérifie le code sur place.
  async function verifierCode(code) {
    const reponse = (unlocked, message) => ({
      unlocked,
      message: message || (unlocked
        ? `Code ${code} accepté.`
        : `Code ${code} refusé. Consultez les fiches ou l'indice d'énigme.`),
    });
    const reglages = window.MUSEE_CONFIG ?? {};
    const joueur = Suivi.joueur().id;
    // Le serveur ne vérifie que les énigmes qu'il a lui-même fournies.
    const enigme = salle.enigmeId;
    const url = enigme && Suivi.adresse('deverrouiller', { salle: salle.id, numero: salle.number, joueur, code, enigme });
    if (url) {
      const envoi = reglages.methodeVerification === 'POST'
        ? {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...Suivi.entetes() },
          body: JSON.stringify({ code, joueur, id_enigma: enigme }),
        }
        : { headers: Suivi.entetes(), cache: 'no-store' };
      try {
        const res = await fetch(url, { ...envoi, signal: AbortSignal.timeout?.(5000) });
        const recu = res.ok ? await res.json() : null;
        const bon = recu?.unlocked ?? recu?.valid;
        if (typeof bon === 'boolean') return reponse(bon, recu.message);
      } catch (_err) {
        // Serveur injoignable : repli local.
      }
    }
    // Énigme reçue sans son code : seul le serveur peut trancher.
    if (!salle.secretCode) {
      return { unlocked: false, injoignable: true, message: 'Le serveur ne répond pas : code non vérifié. Réessayez.' };
    }
    return reponse(code === salle.secretCode);
  }

  /* ---------- Chrono : ne tourne que si la salle est à l'écran ---------- */

  let depuis = null;

  function demarrer() {
    if (!document.hidden) depuis = performance.now();
  }

  function compter() {
    if (depuis === null) return;
    const maintenant = performance.now();
    Progression.ajouterTemps(salle.id, maintenant - depuis);
    depuis = maintenant;
  }

  function arreter() {
    compter();
    depuis = null;
  }

  function afficherChrono() {
    $('chrono').textContent = Progression.format(Progression.lire(salle.id).tempsMs);
  }

  /* ---------- Affichage ---------- */

  function afficherNavigation() {
    $('nav-salles').innerHTML = SALLES.map((s, i) => {
      const base = 'block px-2.5 py-1.5 border-2';
      const libelle = `S${s.number}<span class="hidden sm:inline"> • ${s.shortLabel.split('• ').pop()}</span>`;
      if (!Progression.estOuverte(i)) {
        return `<span class="${base} border-black/40 bg-zinc-200 text-zinc-500" title="Salle ${s.number} verrouillée">${libelle}</span>`;
      }
      const courante = i === index;
      const marque = Progression.lire(s.id).resolue ? ' ✓' : '';
      return `<a href="salle.html?salle=${s.number}" ${courante ? 'aria-current="page"' : ''}
        class="${base} border-black ${courante ? 'bg-stampAmber shadow-brutalSm' : 'bg-white hover:bg-paperDark'}">${libelle}${marque}</a>`;
    }).join('');
  }

  function afficherFiches() {
    const indice = surligner
      ? 'bg-stampAmber text-black border-2 border-black font-bold'
      : 'bg-paper text-zinc-900 border border-black/40';

    const sauves = parSouvenirs ? retablis() : [];
    const complet = parSouvenirs && sauves.every(Boolean);

    $('inventions-cards-grid').innerHTML = salle.inventions.map((inv, i) => {
      const courant = parSouvenirs && !complet && i === choisi;
      const illisible = parSouvenirs && !enTexte(i, sauves);
      let pied = '';
      if (sauves[i]) {
        pied = '<p class="font-mono text-xs font-bold uppercase text-stampGreen">Souvenir sauvé ✓</p>';
      } else if (parSouvenirs) {
        pied = `<button type="button" data-souvenir="${i}" aria-pressed="${courant}"
          class="w-full py-2 font-mono text-xs font-bold uppercase border-2 border-black cursor-pointer ${courant ? 'bg-stampAmber' : 'bg-white hover:bg-stampAmber'}">
          ${courant ? 'Souvenir choisi' : 'Choisir ce souvenir'}</button>`;
      }
      return `
      <article class="min-w-0 break-words bg-white border-2 border-black shadow-brutal p-4 sm:p-5 flex flex-col justify-between gap-4${courant || (!parSouvenirs && i === pieceVisee) ? 'ring-4 ring-stampAmber' : ''}">
        <div>
          <div class="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b-2 border-black">
            <span class="font-mono text-xs font-bold px-2 py-0.5 text-white ${sauves[i] ? 'bg-stampGreen' : 'bg-black'}">${sauves[i] ? inv.annee : inv.year}</span>
            <span class="font-mono text-[11px] font-bold uppercase">${[inv.ref, inv.category].filter(Boolean).join(' • ')}</span>
          </div>
          <h3 class="font-display text-lg sm:text-xl leading-snug mb-2">${illisible ? `Souvenir ${i + 1} illisible` : inv.title}</h3>
          <p class="text-xs sm:text-sm text-zinc-800 leading-relaxed">${illisible ? 'Réglez son orientation dans la vue 3D jusqu\'à pouvoir le lire.' : inv.description}</p>
        </div>
        <div class="space-y-3">
          <div class="p-2.5 font-mono text-xs transition ${indice} ${illisible || !inv.clueDetail ? 'hidden' : ''}">
            <span class="block text-[10px] uppercase opacity-75">${inv.clueTag}</span>
            <span>${inv.clueDetail}</span>
          </div>
          ${pied}
        </div>
      </article>`;
    }).join('');
  }

  // Salles 01 à 04 : la vue 3D de l'énigme et l'indice placé juste en dessous.
  function afficherEnigme() {
    const { essaiResolu } = Progression.lire(salle.id);
    const claire = enigmeEnClair();
    $('titre-3d').textContent = essaiResolu ? 'Énigme reconstituée' : `L'énigme de la salle ${salle.number}`;
    $('commandes-3d').classList.toggle('hidden', sans3d || essaiResolu);
    let texte = 'Faites pivoter l\'énigme (glissez dessus, ou maintenez les flèches) et réglez-la jusqu\'à pouvoir la lire. Les réponses sont sur les fiches ci-dessous.';
    if (essaiResolu) texte = 'Le bon code a reconstitué l\'énigme.';
    else if (claire) texte = 'L\'énigme est écrite à côté du clavier. Les réponses sont sur les fiches ci-dessous.';
    $('indice-3d').textContent = texte;
    $('btn-enclair').classList.toggle('hidden', claire);
    scene?.maj([essaiResolu], 0);
  }

  // Vue 3D, boutons de choix et indice placé juste en dessous.
  function afficherScene() {
    if (!parSouvenirs) {
      afficherEnigme();
      return;
    }
    const sauves = retablis();
    const nombre = sauves.filter(Boolean).length;
    const ensemble = nombre === sauves.length && passage === null;
    const souvenir = salle.inventions[choisi];
    const source = SALLES.find((s) => s.number === souvenir.salleSource);

    $('titre-3d').textContent = `Souvenirs sauvés : ${nombre} / ${sauves.length}`;
    $('choix-3d').innerHTML = sauves.map((sauve, i) => {
      let couleur = 'bg-white hover:bg-paperDark';
      if (sauve) couleur = 'bg-stampGreen text-white';
      else if (i === choisi) couleur = 'bg-stampAmber';
      return `<button type="button" data-choix="${i}" aria-pressed="${i === choisi}" aria-label="Souvenir ${i + 1}${sauve ? ', sauvé' : ''}"
        class="w-8 h-8 font-mono text-xs font-bold border-2 border-black cursor-pointer ${couleur} ${i === choisi ? 'shadow-brutalSm' : ''}">${i + 1}</button>`;
    }).join('');
    $('commandes-3d').classList.toggle('hidden', sans3d || ensemble || sauves[choisi]);

    const aVisiter = !ensemble && !sauves[choisi];
    const ou = `La date à composer est exposée en salle ${source.number} (${source.era}).`;
    let texte;
    if (ensemble) {
      texte = 'Les quatre souvenirs sont sauvés : votre mémoire est entière.';
    } else if (sauves[choisi]) {
      texte = `Souvenir sauvé : ${souvenir.title}, ${souvenir.annee}.`;
    } else if (enTexte(choisi, sauves)) {
      texte = `Énigme : « ${souvenir.enigme} » ${ou}`;
    } else {
      texte = `Faites pivoter le souvenir (glissez dessus, ou maintenez les flèches) et réglez-le jusqu'à lire son énigme. ${ou}`;
    }
    $('indice-3d').textContent = texte;
    $('btn-enclair').classList.toggle('hidden', !aVisiter || enTexte(choisi, sauves));
    const lien = $('lien-salle');
    lien.href = `salle.html?salle=${source.number}`;
    lien.textContent = `Aller voir la salle ${source.number} →`;
    lien.classList.toggle('hidden', !aVisiter);
    lien.classList.toggle('inline-block', aVisiter);

    scene?.maj(sauves, ensemble ? -1 : choisi);
  }

  function afficherCode() {
    $('keypad-screen-value').textContent = [0, 1, 2, 3].map((i) => saisie[i] ?? '_').join(' ');
  }

  function afficherFin(suivi) {
    $('salle-resolue').classList.toggle('hidden', !suivi.essaiResolu);
    if (!suivi.essaiResolu) return;
    const temps = Progression.format(suivi.tempsMs);
    $('resolue-badge').textContent = suivante
      ? `Salle ${salle.number} résolue`
      : 'Grande Archive 2046 • Parcours complété';
    $('resolue-titre').textContent = suivante
      ? `L'étage ${salle.number} est ouvert`
      : 'La mémoire est sauvée';
    $('resolue-texte').textContent = suivante
      ? `Code trouvé en ${temps}. Visitez l'étage, puis passez à l'énigme ${suivante.number}.`
      : `Vous rapportez en 2026 les réussites aperçues en 2046. À vous de les construire. Dernière salle résolue en ${temps}.`;
    $('lien-etage').href = `${accueil}#etage-${salle.number}`;
    $('lien-etage').textContent = `Visiter l'étage ${salle.number} en 3D →`;
  }

  function afficher() {
    const suivi = Progression.lire(salle.id);
    const resolues = SALLES.filter((s) => Progression.lire(s.id).resolue).length;
    const ouvertes = SALLES.filter((_s, i) => Progression.estOuverte(i)).length;

    afficherNavigation();
    $('room-era-badge').textContent = `PÉRIODE ${salle.era}`;
    $('room-status-label').textContent = suivi.essaiResolu ? 'ARCHIVE OUVERTE' : 'EN COURS D\'EXTRACTION';
    $('room-main-title').textContent = salle.title;
    $('room-curatorial-note').textContent = salle.curatorialNote;
    $('room-progress-counter').textContent = `SALLES DÉBLOQUÉES : ${ouvertes} / ${SALLES.length}`;
    $('room-archive-title').textContent = suivante ? 'Dossiers d\'inventions & réussites' : 'Souvenirs à reconstituer';
    $('room-archive-count').textContent = `${salle.inventions.length} FICHES`;
    $('keypad-room-tag').textContent = suivante
      ? `Porte de l'étage ${salle.number}`
      : 'Verrou final • Archive 2046';
    // Salle 05 : « riddlePrompt » est la consigne. Ailleurs, c'est l'énigme, cachée dans la 3D.
    $('room-puzzle-prompt').textContent = parSouvenirs || enigmeEnClair()
      ? salle.riddlePrompt
      : 'L\'énigme est cachée dans la vue 3D : réglez-la jusqu\'à pouvoir la lire, puis composez le code.';

    const boutonIndices = $('btn-toggle-clues');
    boutonIndices.textContent = surligner ? 'Indices d\'archive surlignés ✓' : 'Surligner les indices d\'archive';
    boutonIndices.setAttribute('aria-pressed', surligner);
    boutonIndices.className = `px-3.5 py-2 font-mono text-xs font-bold uppercase border-2 border-black shadow-brutalSm transition cursor-pointer ${
      surligner ? 'bg-stampAmber' : 'bg-paper hover:bg-stampAmber'
    }`;

    const valider = $('btn-validate');
    valider.disabled = suivi.essaiResolu;
    if (suivi.essaiResolu) valider.textContent = parSouvenirs ? 'Mémoire restaurée ✓' : 'Code trouvé ✓';
    else if (parSouvenirs) valider.textContent = 'Restaurer ce souvenir →';
    else if (suivante) valider.textContent = `Ouvrir l'étage ${salle.number} →`;
    else valider.textContent = 'Valider le code de l\'Archive 2046 →';
    $('keypad-screen-label').textContent = parSouvenirs ? 'Année' : 'Code';

    const souvenir = salle.inventions[choisi];
    const boite = $('puzzle-hint-box');
    boite.textContent = parSouvenirs
      ? `Réponse : ce souvenir est exposé en salle ${souvenir.salleSource}. Son année : ${souvenir.annee}.`
      : `Indice : ${salle.hintText}`;
    boite.classList.toggle('hidden', !indiceOuvert);
    // Une énigme venue du serveur peut ne pas avoir d'indice.
    $('btn-hint').classList.toggle('hidden', !parSouvenirs && !salle.hintText);

    $('expedition-percent-label').textContent = `${(resolues / SALLES.length) * 100}% (${resolues}/${SALLES.length})`;
    $('expedition-progress-bar').style.width = `${(resolues / SALLES.length) * 100}%`;

    afficherFin(suivi);
    afficherFiches();
    afficherScene();
    afficherCode();
    afficherChrono();
  }

  /* ---------- Actions ---------- */

  function message(texte, reussi) {
    const zone = $('keypad-feedback');
    zone.textContent = texte;
    zone.className = `mt-3 p-3 font-mono text-xs font-bold border-2 border-black ${
      reussi ? 'bg-emerald-200 text-black' : 'bg-stampRed text-white'
    }`;
  }

  function taper(touche) {
    if (Progression.lire(salle.id).essaiResolu) return;
    if (touche === 'C') saisie = [];
    else if (touche === '⌫') saisie.pop();
    else if (saisie.length < 4) saisie.push(touche);
    afficherCode();
  }

  function secouer() {
    const panneau = $('keypad-panel');
    panneau.classList.remove('shake-error');
    void panneau.offsetWidth;
    panneau.classList.add('shake-error');
  }

  function annulerPassage() {
    clearTimeout(passage);
    passage = null;
  }

  function choisir(i) {
    annulerPassage();
    choisi = i;
    saisie = [];
    indiceOuvert = false;
    $('keypad-feedback').className = 'hidden';
    afficher();
  }

  function restaurer() {
    if (Progression.lire(salle.id).essaiResolu || retablis()[choisi]) return;
    if (saisie.length < 4) {
      message('Composez une année à 4 chiffres avant de valider.', false);
      return;
    }
    const souvenir = salle.inventions[choisi];
    const annee = saisie.join('');
    saisie = [];
    compter();

    if (annee !== souvenir.annee) {
      Progression.erreur(salle.id);
      afficherCode();
      message(`${annee} n'est pas l'année de ce souvenir. Retournez voir la salle ${souvenir.salleSource}.`, false);
      secouer();
      return;
    }

    Progression.retablir(salle.id, choisi);
    indiceOuvert = false;
    const suivant = retablis().indexOf(false);
    if (suivant === -1) Progression.resoudre(salle.id);

    // Laisser le temps de voir le souvenir se reformer avant la suite.
    annulerPassage();
    passage = setTimeout(() => {
      passage = null;
      if (suivant !== -1) choisi = suivant;
      afficher();
      if (suivant === -1) $('salle-resolue').scrollIntoView({ block: 'nearest' });
    }, 2200);
    afficher();
    message(`Souvenir sauvé : ${souvenir.title}, ${souvenir.annee}.`, true);
  }

  async function valider() {
    if (parSouvenirs) {
      restaurer();
      return;
    }
    if (verification) return;
    if (saisie.length < 4) return message('Saisissez 4 chiffres sur le clavier avant de valider.', false);

    verification = true;
    const resultat = await verifierCode(saisie.join(''));
    verification = false;
    saisie = [];
    compter();

    if (resultat.injoignable) {
      // Rien à reprocher au joueur : ni erreur comptée, ni secousse.
      afficherCode();
      message(resultat.message, false);
    } else if (resultat.unlocked) {
      Progression.resoudre(salle.id);
      afficher();
      message(resultat.message, true);
      $('salle-resolue').scrollIntoView({ block: 'nearest' });
    } else {
      Progression.erreur(salle.id);
      afficherCode();
      message(resultat.message, false);
      secouer();
    }
  }

  function rejouer() {
    Progression.rejouer(salle.id);
    saisie = [];
    surligner = false;
    indiceOuvert = false;
    annulerPassage();
    enClair.clear();
    choisi = 0;
    $('keypad-feedback').className = 'hidden';
    demarrer();
    afficher();
    window.scrollTo({ top: 0 });
  }

  // Les touches du digicode sont créées une seule fois, pour garder le focus clavier.
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].forEach((touche) => {
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.textContent = touche;
    if (touche === 'C') bouton.setAttribute('aria-label', 'Effacer tout');
    if (touche === '⌫') bouton.setAttribute('aria-label', 'Effacer le dernier chiffre');
    bouton.className = `py-2.5 font-mono text-base font-bold border-2 border-black shadow-brutalSm active:translate-x-[1px] active:translate-y-[1px] transition cursor-pointer ${
      touche === 'C' || touche === '⌫' ? 'bg-paperDark hover:bg-stampRed hover:text-white' : 'bg-white hover:bg-stampAmber'
    }`;
    bouton.addEventListener('click', () => taper(touche));
    $('mechanical-keypad-grid').appendChild(bouton);
  });

  $('btn-validate').addEventListener('click', valider);
  $('btn-toggle-clues').addEventListener('click', () => { surligner = !surligner; afficher(); });
  $('btn-hint').addEventListener('click', () => {
    indiceOuvert = !indiceOuvert;
    if (indiceOuvert) Progression.indice(salle.id);
    afficher();
  });
  $('btn-replay').addEventListener('click', rejouer);
  // Régler le souvenir : par petits pas, en continu tant que le bouton reste enfoncé.
  const PAS = 0.02;
  let attente = null;
  let repetition = null;

  function lacher() {
    clearTimeout(attente);
    clearInterval(repetition);
  }

  document.querySelectorAll('[data-tourner]').forEach((bouton) => {
    const [dx, dy] = bouton.dataset.tourner.split(',').map(Number);
    const unPas = () => scene?.tourner(dx * PAS, dy * PAS);
    bouton.addEventListener('pointerdown', (evenement) => {
      if (evenement.button !== 0) return;
      lacher();
      unPas();
      attente = setTimeout(() => { repetition = setInterval(unPas, 40); }, 250);
    });
    ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach((type) => bouton.addEventListener(type, lacher));
    // Activé au clavier : un pas par appui (Entrée maintenue se répète toute seule).
    bouton.addEventListener('click', (evenement) => { if (evenement.detail === 0) unPas(); });
    bouton.addEventListener('contextmenu', (evenement) => evenement.preventDefault());
  });
  window.addEventListener('blur', lacher);
  $('scene-3d').addEventListener('keydown', (evenement) => {
    const sens = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[evenement.key];
    if (!sens) return;
    evenement.preventDefault();
    scene?.tourner(sens[0] * PAS, sens[1] * PAS);
  });
  $('btn-enclair').addEventListener('click', () => {
    enClair.add(choisi);
    afficher();
  });
  $('choix-3d').addEventListener('click', (evenement) => {
    const bouton = evenement.target.closest('[data-choix]');
    if (!bouton) return;
    const i = Number(bouton.dataset.choix);
    choisir(i);
    document.querySelector(`[data-choix="${i}"]`)?.focus({ preventScroll: true });
  });
  $('inventions-cards-grid').addEventListener('click', (evenement) => {
    const bouton = evenement.target.closest('[data-souvenir]');
    if (!bouton) return;
    const i = Number(bouton.dataset.souvenir);
    choisir(i);
    // Les fiches sont redessinées : rendre le focus, et montrer le clavier sur petit écran.
    document.querySelector(`[data-souvenir="${i}"]`)?.focus({ preventScroll: true });
    if (window.innerWidth < 1024) $('panneau-3d').scrollIntoView({ block: 'nearest' });
  });

  document.addEventListener('visibilitychange', () => (document.hidden ? arreter() : demarrer()));
  window.addEventListener('pagehide', arreter);
  window.addEventListener('pageshow', (evenement) => {
    if (!evenement.persisted) return;
    demarrer();
    afficher();
  });
  setInterval(() => { compter(); afficherChrono(); }, 500);

  Progression.entrer(salle.id);
  document.title = `${salle.title} | Musée des Réussites 2046`;
  // « Accueil » ramène à l'étage de cette salle, dans la tour.
  $('lien-accueil').href = `${accueil}#etage-${salle.number}`;
  $('lien-retour-tour').href = accueil;
  if (parSouvenirs) {
    const aSauver = pieceVisee >= 0 && !retablis()[pieceVisee];
    choisi = aSauver ? pieceVisee : Math.max(0, retablis().indexOf(false));
  } else {
    $('scene-3d').setAttribute('aria-label', 'Vue 3D de l\'énigme : tournez-la avec les flèches du clavier');
  }
  $('panneau-3d').classList.remove('hidden');
  demarrer();
  afficher();
  if (pieceVisee >= 0 && !parSouvenirs) {
    $('inventions-cards-grid').children[pieceVisee]?.scrollIntoView({ block: 'nearest' });
  }

  SceneEnigme.creer($('scene-3d'), salle, {
    calme: mouvementReduit,
    angles: Progression.lire(salle.id).angles,
    onNettete: (part) => {
      $('nettete-valeur').textContent = `${part} %`;
      $('nettete-barre').style.width = `${part}%`;
    },
    // Le réglage est gardé : aller voir une autre salle ne l'efface pas.
    onRegle: (i, angle) => Progression.regler(salle.id, i, angle),
  })
    .then((vue) => {
      scene = vue;
      afficherScene();
    })
    .catch((erreur) => {
      // Pas de réseau ou pas de WebGL : tout se lit directement sur la page.
      console.warn('Vue 3D indisponible', erreur);
      sans3d = true;
      $('scene-3d').className = 'p-4 font-mono text-xs';
      $('scene-3d').removeAttribute('tabindex');
      $('scene-3d').textContent = parSouvenirs
        ? 'La vue 3D ne se lance pas sur cet appareil : les souvenirs sont lisibles directement.'
        : 'La vue 3D ne se lance pas sur cet appareil : l\'énigme est écrite à côté du clavier.';
      $('commandes-3d').classList.add('hidden');
      afficher();
    });
});
