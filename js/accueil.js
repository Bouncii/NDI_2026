/**
 * Accueil : la tour du temps (3e personne), l'intérieur de chaque étage (1re personne),
 * et le tableau de bord qui donne les mêmes accès sans 3D.
 * L'adresse dit où l'on est : « #tour » ou « #etage-02 ».
 */
Contenu.pret.then(() => {
  const $ = (id) => document.getElementById(id);
  const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CLE_VUES = 'museum_2046_expos_vues'; // étages déjà vus allumés
  // Deux modèles d'étage à comparer : le couloir (index.html) et la salle ouverte.
  const PAGE = location.pathname.endsWith('index-ouvert.html') ? 'index-ouvert.html' : 'index.html';
  const AUTRE = PAGE === 'index.html' ? 'index-ouvert.html' : 'index.html';
  try {
    sessionStorage.setItem('museum_2046_accueil', PAGE); // salle.html ramènera ici
  } catch (_err) {
    // Sans stockage, salle.html ramène au modèle par défaut.
  }
  const conteneur = $('scene-galerie');

  let mode = 'tour'; // 'tour' ou 'etage'
  let courant = null; // étage choisi dans la tour, ou visité
  let visee = null; // dans un étage : exposition regardée de près
  let vue = null; // la vue 3D affichée
  let jeton = 0; // écarte une vue devenue inutile pendant son chargement
  let affiche = ''; // mode et étage de la vue affichée
  let sans3d = false;

  // Rideau noir entre la tour et un étage.
  const rideau = document.createElement('div');
  rideau.className = 'absolute inset-0 z-10 bg-[#0B0F17] pointer-events-none opacity-0 transition-opacity duration-300';

  const nomCourt = (salle) => salle.title.replace(/^Salle \d+ : /, '');
  const accord = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

  const ETATS = {
    resolue: { texte: 'Résolue', classe: 'bg-stampGreen text-white', bouton: 'Revoir' },
    encours: { texte: 'En cours', classe: 'bg-stampAmber', bouton: 'Reprendre' },
    ouverte: { texte: 'À ouvrir', classe: 'bg-white', bouton: 'Résoudre' },
    verrouillee: { texte: 'Verrouillée', classe: 'bg-paperDark text-zinc-600', bouton: null },
  };

  function lireSalles() {
    return SALLES.map((salle, index) => {
      const suivi = Progression.lire(salle.id);
      let etat = 'ouverte';
      if (!Progression.estOuverte(index)) etat = 'verrouillee';
      else if (suivi.resolue) etat = 'resolue';
      else if (suivi.commencee) etat = 'encours';
      // Temps affiché : le meilleur si la salle a été résolue, sinon le temps déjà passé.
      return { salle, suivi, etat, temps: suivi.meilleurMs ?? suivi.tempsMs };
    });
  }

  const prochaine = (salles) => salles.findIndex((s) => s.etat === 'encours' || s.etat === 'ouverte');

  /* ---------- Tableau de bord ---------- */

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

  function afficher() {
    const salles = lireSalles();
    const resolues = salles.filter((s) => s.suivi.resolue).length;
    const termine = resolues === salles.length;

    $('titre-accueil').textContent = termine ? 'La mémoire est sauvée' : 'Votre expédition';
    $('total-salles').textContent = `${resolues} / ${salles.length}`;
    // Secondes entières, pour que le total égale la somme des lignes affichées.
    $('total-temps').textContent = Progression.format(
      salles.reduce((somme, s) => somme + Math.floor(s.temps / 1000) * 1000, 0),
    );
    $('total-erreurs').textContent = salles.reduce((somme, s) => somme + s.suivi.erreurs, 0);
    $('barre-progression').style.width = `${(resolues / salles.length) * 100}%`;

    const { texte, numero } = boutonContinuer(salles);
    $('bouton-continuer').textContent = texte;
    $('bouton-continuer').href = `salle.html?salle=${numero}`;

    $('registre').innerHTML = salles.map(ligne).join('');

    if (vue) {
      if (mode === 'tour') {
        vue.maj(donneesTour(salles));
        nouveautes(salles);
      } else {
        vue.maj(donneesEtage(salles, courant));
      }
    }
    commandes(salles);
    fiche(salles);
  }

  /* ---------- Ce que montrent la tour et les étages ---------- */

  const donneesTour = (salles) => salles.map(({ salle, etat }) => ({
    numero: salle.number, era: salle.era, titre: nomCourt(salle), etat,
  }));

  // Les pièces d'un étage sont les inventions de la salle, sans leurs dates (la salle 05 les demande).
  function donneesEtage(salles, i) {
    const { salle, suivi, etat, temps } = salles[i];
    const souvenir = salle.mecanique === 'souvenirs';
    return {
      index: i,
      numero: salle.number,
      era: salle.era,
      titre: nomCourt(salle),
      etat,
      mesure: suivi.commencee ? `${Progression.format(temps)} · ${suivi.erreurs} err.` : 'Pas encore chronométrée',
      pieces: salle.inventions.map((inv, k) => ({
        titre: inv.title,
        // Un souvenir indique l'étage où sa date a été vue.
        categorie: souvenir ? `VU À L'ÉTAGE ${inv.salleSource}` : inv.category,
        souvenir,
        sauve: !souvenir || suivi.resolue || suivi.souvenirs.includes(k),
      })),
    };
  }

  // Les étages débloqués depuis la dernière visite s'allument sous les yeux du visiteur.
  function nouveautes(salles) {
    const ouverts = salles.flatMap((s, i) => (s.etat === 'verrouillee' ? [] : [i]));
    let vus = [0];
    try {
      vus = JSON.parse(localStorage.getItem(CLE_VUES)) ?? [0];
      localStorage.setItem(CLE_VUES, JSON.stringify(ouverts));
    } catch (_err) {
      // Stockage indisponible : pas d'animation, rien de grave.
    }
    return ouverts.filter((i) => !vus.includes(i));
  }

  /* ---------- Habillage de la vue 3D ---------- */

  function entete() {
    const tour = mode === 'tour';
    const salle = SALLES[courant];
    $('titre-galerie').textContent = tour ? 'La tour du temps' : `Étage ${salle.number} · ${salle.era}`;
    $('aide-galerie').textContent = tour
      ? 'Un clic : l\'ascenseur y monte · second clic : énigme, puis étage · glisser : tourner'
      : ['ZQSD ou flèches : marcher · glisser : regarder · clic sur une exposition : sa fiche', SceneEtage.aide].filter(Boolean).join(' · ');
    $('lien-modele').href = `${AUTRE}${location.hash}`;
    conteneur.setAttribute('aria-label', tour
      ? 'La tour du temps, cinq étages. Flèches haut et bas pour changer d\'étage, Entrée pour résoudre son énigme ou, une fois résolue, y entrer.'
      : `Intérieur de l'étage ${salle.number}, à la première personne. Flèches ou ZQSD pour marcher, touches 1 à 5 pour aller à une exposition, Entrée pour ouvrir sa fiche, Échap pour revenir à la tour.${SceneEtage.aide ? ' Avancer dans le vide ramène aussi à la tour.' : ''}`);
    // Un étage prend toute la fenêtre ; la tour laisse descendre jusqu'au tableau de bord.
    $('galerie').classList.toggle('immersion', !tour);
    document.documentElement.classList.toggle('immersion', !tour);
    $('liens-tour').classList.toggle('hidden', !tour);
    $('btn-tour').classList.toggle('hidden', tour);
    $('commandes-tour').classList.toggle('hidden', !tour);
    $('commandes-etage').classList.toggle('hidden', tour);
    $('fiche-porte').classList.remove('hidden');
  }

  function commandes(salles = lireSalles()) {
    // Les boutons sont créés une fois : les remplacer ferait perdre le focus clavier.
    if (!$('etages-tour').children.length) {
      $('etages-tour').innerHTML = salles.map((s, i) => `<button type="button" data-etage="${i}">${s.salle.number}</button>`).join('');
    }
    [...$('etages-tour').children].forEach((bouton, i) => {
      const { salle, etat } = salles[i];
      const { texte, classe } = ETATS[etat];
      bouton.className = `w-9 h-9 border-2 border-black cursor-pointer hover:bg-stampAmber ${classe} ${etat === 'verrouillee' ? 'border-dashed' : ''} ${i === courant ? 'ring-4 ring-black' : ''}`;
      bouton.setAttribute('aria-label', `Étage ${salle.number} (${texte.toLowerCase()})`);
      bouton.setAttribute('aria-pressed', i === courant);
    });
  }

  function boutonsPieces() {
    const { inventions } = SALLES[courant];
    const classe = 'h-9 min-w-[2.25rem] px-2 uppercase border-2 border-black bg-white hover:bg-stampAmber cursor-pointer';
    $('pieces-etage').innerHTML = [
      ...inventions.map((inv, k) => `<button type="button" data-piece="${k}" aria-label="Aller à la pièce ${k + 1}" class="${classe}">${k + 1}</button>`),
      `<button type="button" data-piece="${inventions.length}" class="${classe}">Énigme</button>`,
    ].join('');
  }

  // Le panneau sous la vue dit où l'on est et ce qu'on peut faire.
  function fiche(salles = lireSalles()) {
    if (courant === null) return;
    const action = $('porte-action');
    const { salle, suivi, etat, temps } = salles[courant];
    const mesures = suivi.commencee ? ` · ${Progression.format(temps)} · ${accord(suivi.erreurs, 'erreur')}` : '';
    action.disabled = false;

    if (mode === 'tour') {
      $('porte-titre').textContent = `Étage ${salle.number} · ${nomCourt(salle)}`;
      if (etat === 'verrouillee') {
        $('porte-detail').textContent = `Étage fermé : résolvez d'abord l'énigme ${salles[courant - 1].salle.number}.`;
        action.textContent = 'Fermé';
        action.disabled = true;
        return;
      }
      if (etat === 'resolue') {
        $('porte-detail').textContent = `${salle.era} · ${ETATS[etat].texte}${mesures}`;
        action.textContent = `Entrer dans l'étage ${salle.number} →`;
        return;
      }
      $('porte-detail').textContent = `${salle.era} · résolvez son énigme pour y entrer${mesures}`;
      action.textContent = `${etat === 'encours' ? 'Reprendre' : 'Résoudre'} l'énigme ${salle.number} →`;
      return;
    }

    const piece = visee === null ? null : salle.inventions[visee];
    if (piece) {
      $('porte-titre').textContent = piece.title;
      const rang = `${visee + 1} sur ${salle.inventions.length}`;
      $('porte-detail').textContent = piece.salleSource
        ? `Souvenir ${rang} · sa date a été vue à l'étage ${piece.salleSource}`
        : [`Pièce ${rang}`, piece.category].filter(Boolean).join(' · ');
    } else {
      $('porte-titre').textContent = `Étage ${salle.number} · ${nomCourt(salle)}`;
      $('porte-detail').textContent = visee === null
        ? 'Visitez les pièces ; au fond, le panneau rouvre l\'énigme.'
        : `${ETATS[etat].texte}${mesures}`;
    }
    action.textContent = `Revoir l'énigme ${salle.number} →`;
  }

  /* ---------- Passer de la tour aux étages ---------- */

  const voiler = (oui) => {
    rideau.classList.toggle('opacity-0', !oui);
    rideau.classList.toggle('opacity-100', oui);
  };

  // Depuis la tour : l'énigme d'abord, l'étage en 3D une fois qu'elle est résolue.
  function entrerEtage(i) {
    voiler(true);
    setTimeout(() => {
      if (!Progression.estVisitable(i)) {
        window.location.href = `salle.html?salle=${SALLES[i].number}`;
        return;
      }
      location.hash = `#etage-${SALLES[i].number}`;
      // Noté sur cette entrée d'historique : « La tour » pourra revenir en arrière.
      history.replaceState({ depuisTour: true }, '');
    }, calme ? 0 : 250);
  }

  function versTour() {
    voiler(true);
    // Sur une autre entrée (après « Tableau de bord », arrivée directe), on va à la tour.
    if (history.state?.depuisTour) history.back();
    else location.hash = '#tour';
  }

  // Ce que demande l'adresse ; null pour une ancre ordinaire (#tableau).
  function lireAdresse() {
    const etage = location.hash.match(/^#etage-0([1-5])$/);
    if (etage) return { voulu: 'etage', i: Number(etage[1]) - 1 };
    if (!location.hash || location.hash === '#tour') return { voulu: 'tour' };
    return null;
  }

  // Place prise en haut et en bas par les commandes : la 3D se cadre dans ce qui reste.
  const marges = () => ({
    haut: $('hud-haut').offsetTop + $('hud-haut').offsetHeight,
    bas: $('hud-bas').offsetParent ? $('hud-bas').offsetParent.clientHeight - $('hud-bas').offsetTop : 0,
  });

  const creerTour = (salles) => {
    const nouveaux = nouveautes(salles);
    // Un étage vient de s'ouvrir : l'ascenseur y monte depuis celui d'en dessous.
    let depart;
    if (nouveaux.length) {
      courant = Math.max(...nouveaux);
      depart = Math.max(0, courant - 1);
    }
    return SceneTour.creer(donneesTour(salles), {
      calme,
      marges,
      nouveaux,
      choisi: courant,
      depart,
      onChoisir(i) {
        courant = i;
        commandes();
        fiche();
      },
      onEntrer: entrerEtage,
    });
  };

  const creerEtage = (salles) => SceneEtage.creer(donneesEtage(salles, courant), {
    calme,
    marges,
    onVisee(i) {
      visee = i;
      // Le premier appel arrive pendant le démarrage : la fiche suit une fois la vue prête.
      if (vue) fiche();
    },
    onEntrer(i) {
      const { number, inventions } = SALLES[courant];
      const piece = i < inventions.length ? `#piece-${i + 1}` : '';
      window.location.href = `salle.html?salle=${number}${piece}`;
    },
    onSortir: versTour,
  });

  async function montrer(demande) {
    if (sans3d || !demande) return;
    const salles = lireSalles();
    let { voulu } = demande;
    if (voulu === 'etage') {
      courant = demande.i;
      // Énigme pas encore résolue : on reste dans la tour, devant l'étage.
      if (!Progression.estVisitable(courant)) {
        voulu = 'tour';
        history.replaceState(null, '', '#tour');
      }
    }
    courant ??= Math.max(0, prochaine(salles));
    const cle = voulu === 'tour' ? 'tour' : `etage-${courant}`;
    if (vue && cle === affiche) {
      voiler(false);
      // Déjà dans la tour : l'ascenseur monte tout de même à l'étage demandé.
      if (mode === 'tour' && demande.voulu === 'etage') vue.choisir(demande.i);
      return;
    }

    const moi = ++jeton;
    mode = voulu;
    visee = null;
    affiche = cle;
    vue?.detruire();
    vue = null;
    voiler(true);
    entete();
    if (mode === 'etage') boutonsPieces();
    try {
      const nouvelle = await (mode === 'tour' ? creerTour(salles) : creerEtage(salles));
      if (moi !== jeton) {
        nouvelle.detruire();
        return;
      }
      conteneur.replaceChildren(nouvelle.element, rideau);
      vue = nouvelle;
      vue.demarrer(conteneur);
      commandes();
      fiche();
      vue.cadrer();
      // Dans un étage, on peut marcher au clavier sans cliquer d'abord.
      if (mode === 'etage') conteneur.focus({ preventScroll: true });
      requestAnimationFrame(() => voiler(false));
      setTimeout(() => voiler(false), 100); // onglet en arrière-plan : pas d'image suivante
    } catch (erreur) {
      console.warn('Musée 3D indisponible', erreur);
      sans3d = true;
      $('galerie').classList.remove('immersion');
      $('galerie').classList.add('sans3d');
      document.documentElement.classList.remove('immersion');
      conteneur.className = 'musee-scene p-4';
      conteneur.removeAttribute('tabindex');
      conteneur.innerHTML = '<p class="font-mono text-sm font-bold">Le musée en 3D ne se lance pas sur cet appareil. Toutes les salles restent accessibles par le <a href="#tableau" class="underline">tableau de bord</a> ci-dessous.</p>';
      $('titre-galerie').textContent = 'La tour du temps';
      ['aide-galerie', 'btn-tour', 'commandes-tour', 'commandes-etage', 'fiche-porte']
        .forEach((id) => $(id).classList.add('hidden'));
      $('aide-galerie').classList.remove('lg:block');
      $('liens-tour').classList.remove('hidden');
    }
  }

  /* ---------- Commandes ---------- */

  // Positions physiques des touches : ZQSD sur un clavier français, WASD ailleurs.
  const MARCHE = {
    ArrowUp: 'avant', KeyW: 'avant', ArrowDown: 'arriere', KeyS: 'arriere',
    ArrowLeft: 'gauche', KeyA: 'gauche', ArrowRight: 'droite', KeyD: 'droite',
  };

  function toucheTour(e) {
    const chiffre = e.code.match(/^(?:Digit|Numpad)([1-5])$/)?.[1];
    if (chiffre) vue.choisir(Number(chiffre) - 1);
    else if (MARCHE[e.code] === 'avant') vue.choisir(courant + 1);
    else if (MARCHE[e.code] === 'arriere') vue.choisir(courant - 1);
    else if (MARCHE[e.code] === 'gauche') vue.tourner(1);
    else if (MARCHE[e.code] === 'droite') vue.tourner(-1);
    else if (e.key === 'Enter' && e.target === conteneur) vue.entrer(courant);
    else return;
    e.preventDefault();
  }

  function toucheEtage(e) {
    const chiffre = e.code.match(/^(?:Digit|Numpad)([1-5])$/)?.[1];
    if (MARCHE[e.code]) vue.appuyer(MARCHE[e.code]);
    else if (chiffre) vue.aller(Number(chiffre) - 1);
    else if (e.key === 'Enter' && e.target === conteneur) $('porte-action').click();
    else if (e.key === 'Escape') versTour();
    else return;
    e.preventDefault();
  }

  function brancher() {
    const section = $('galerie');
    const relacher = () => { if (mode === 'etage') vue?.toutRelacher(); };

    section.addEventListener('keydown', (e) => {
      if (!vue || e.ctrlKey || e.metaKey || e.altKey) return;
      if (mode === 'tour') toucheTour(e);
      else toucheEtage(e);
    });
    section.addEventListener('keyup', (e) => { if (mode === 'etage' && MARCHE[e.code]) vue?.relacher(MARCHE[e.code]); });
    section.addEventListener('focusout', (e) => { if (!section.contains(e.relatedTarget)) relacher(); });
    window.addEventListener('blur', relacher);
    conteneur.addEventListener('pointerdown', () => conteneur.focus({ preventScroll: true }));
    // Les commandes changent de hauteur avec leur texte : la vue se recadre.
    const suiviCommandes = new ResizeObserver(() => vue?.cadrer());
    ['hud-haut', 'hud-bas'].forEach((id) => suiviCommandes.observe($(id)));

    section.querySelectorAll('[data-marche]').forEach((bouton) => {
      const nom = bouton.dataset.marche;
      bouton.addEventListener('pointerdown', () => vue?.appuyer(nom));
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((type) => {
        bouton.addEventListener(type, () => vue?.relacher?.(nom));
      });
      // Activé au clavier ou par un lecteur d'écran : un pas à la fois.
      bouton.addEventListener('click', (e) => { if (e.detail === 0) vue?.pas(nom); });
    });
    section.querySelectorAll('[data-pivoter]').forEach((bouton) => {
      bouton.addEventListener('click', () => vue?.tourner(Number(bouton.dataset.pivoter)));
    });
    $('etages-tour').addEventListener('click', (e) => {
      const bouton = e.target.closest('[data-etage]');
      if (bouton) vue?.choisir(Number(bouton.dataset.etage));
    });
    $('pieces-etage').addEventListener('click', (e) => {
      const bouton = e.target.closest('[data-piece]');
      if (bouton) vue?.aller(Number(bouton.dataset.piece));
    });
    $('btn-entree').addEventListener('click', () => vue?.revenirEntree());
    $('btn-tour').addEventListener('click', versTour);
    $('porte-action').addEventListener('click', () => {
      if (!vue || $('porte-action').disabled) return;
      if (mode === 'tour') vue.entrer(courant);
      else vue.entrer(visee ?? SALLES[courant].inventions.length);
    });
  }

  $('btn-reset').addEventListener('click', () => {
    if (!window.confirm('Effacer la progression et les temps des 5 salles ?')) return;
    Progression.reinitialiser();
    try {
      localStorage.removeItem(CLE_VUES);
    } catch (_err) {
      // Idem.
    }
    // La tour est reconstruite, tout refermé.
    vue?.detruire();
    vue = null;
    courant = 0;
    history.replaceState(null, '', '#tour');
    afficher();
    montrer({ voulu: 'tour' });
  });

  window.addEventListener('hashchange', () => montrer(lireAdresse()));
  // Retour arrière du navigateur ou salle jouée dans un autre onglet : on rafraîchit.
  window.addEventListener('pageshow', (evenement) => {
    if (!evenement.persisted) return;
    vue?.refermer();
    voiler(false);
    afficher();
  });
  window.addEventListener('storage', afficher);

  brancher();
  afficher();
  montrer(lireAdresse() ?? { voulu: 'tour' });
});
