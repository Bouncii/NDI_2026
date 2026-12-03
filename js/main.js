/**
 * Page d'une salle (salle.html?salle=01 à 05) : chrono, affichage et digicode.
 */
(() => {
  const $ = (id) => document.getElementById(id);
  const numero = (new URLSearchParams(location.search).get('salle') ?? '').padStart(2, '0');
  const index = SALLES.findIndex((s) => s.number === numero);

  // Adresse inconnue ou salle pas encore ouverte : retour à l'accueil.
  if (index < 0 || !Progression.estOuverte(index)) {
    location.replace('index.html');
    return;
  }

  const salle = SALLES[index];
  const suivante = SALLES[index + 1];
  let saisie = [];
  let surligner = false;
  let indiceOuvert = false;
  let verification = false;

  // Appelle l'API Express si elle tourne, sinon vérifie le code sur place.
  async function verifierCode(code) {
    try {
      const res = await fetch(`/api/unlock-room/${salle.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      if (res.ok) return await res.json();
    } catch (_err) {
      // Pas de serveur : repli local.
    }
    const unlocked = code === salle.secretCode;
    return {
      unlocked,
      message: unlocked
        ? `Code ${code} accepté.`
        : `Code ${code} refusé. Consultez les fiches ou l'indice d'énigme.`,
    };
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
      const libelle = `S${s.number}<span class="hidden sm:inline"> • ${s.shortLabel.split('• ')[1]}</span>`;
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

    $('inventions-cards-grid').innerHTML = salle.inventions.map((inv) => `
      <article class="bg-white border-2 border-black shadow-brutal p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div>
          <div class="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b-2 border-black">
            <span class="font-mono text-xs font-bold px-2 py-0.5 bg-black text-white">${inv.year}</span>
            <span class="font-mono text-[11px] font-bold uppercase">${inv.ref} • ${inv.category}</span>
          </div>
          <h3 class="font-display text-lg sm:text-xl leading-snug mb-2">${inv.title}</h3>
          <p class="text-xs sm:text-sm text-zinc-800 leading-relaxed">${inv.description}</p>
        </div>
        <div class="p-2.5 font-mono text-xs transition ${indice}">
          <span class="block text-[10px] uppercase opacity-75">${inv.clueTag}</span>
          <span>${inv.clueDetail}</span>
        </div>
      </article>`).join('');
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
      ? `La salle ${suivante.number} est ouverte`
      : 'La mémoire est sauvée';
    $('resolue-texte').textContent = suivante
      ? `Code trouvé en ${temps}.`
      : `Vous rapportez en 2026 les réussites aperçues en 2046. À vous de les construire. Dernière salle résolue en ${temps}.`;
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
      ? `Sas salle ${salle.number} → ${suivante.number}`
      : 'Verrou final • Archive 2046';
    $('room-puzzle-prompt').textContent = salle.riddlePrompt;

    const boutonIndices = $('btn-toggle-clues');
    boutonIndices.textContent = surligner ? 'Indices d\'archive surlignés ✓' : 'Surligner les indices d\'archive';
    boutonIndices.setAttribute('aria-pressed', surligner);
    boutonIndices.className = `px-3.5 py-2 font-mono text-xs font-bold uppercase border-2 border-black shadow-brutalSm transition cursor-pointer ${
      surligner ? 'bg-stampAmber' : 'bg-paper hover:bg-stampAmber'
    }`;

    const valider = $('btn-validate');
    valider.disabled = suivi.essaiResolu;
    if (suivi.essaiResolu) valider.textContent = 'Code trouvé ✓';
    else if (suivante) valider.textContent = `Déverrouiller la salle ${suivante.number} →`;
    else valider.textContent = 'Valider le code de l\'Archive 2046 →';

    const boite = $('puzzle-hint-box');
    boite.textContent = `Indice : ${salle.hintText}`;
    boite.classList.toggle('hidden', !indiceOuvert);

    $('expedition-percent-label').textContent = `${(resolues / SALLES.length) * 100}% (${resolues}/${SALLES.length})`;
    $('expedition-progress-bar').style.width = `${(resolues / SALLES.length) * 100}%`;

    afficherFin(suivi);
    afficherFiches();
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

  async function valider() {
    if (verification) return;
    if (saisie.length < 4) return message('Saisissez 4 chiffres sur le clavier avant de valider.', false);

    verification = true;
    const resultat = await verifierCode(saisie.join(''));
    verification = false;
    saisie = [];
    compter();

    if (resultat.unlocked) {
      Progression.resoudre(salle.id);
      afficher();
      message(resultat.message, true);
      $('salle-resolue').scrollIntoView({ block: 'nearest' });
    } else {
      Progression.erreur(salle.id);
      afficherCode();
      message(resultat.message, false);
      const panneau = $('keypad-panel');
      panneau.classList.remove('shake-error');
      void panneau.offsetWidth;
      panneau.classList.add('shake-error');
    }
  }

  function rejouer() {
    Progression.rejouer(salle.id);
    saisie = [];
    surligner = false;
    indiceOuvert = false;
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
  demarrer();
  afficher();
})();
