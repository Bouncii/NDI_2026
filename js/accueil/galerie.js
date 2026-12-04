/**
 * Contrôleur de la galerie 3D sur l'accueil : la tour (3e personne) et l'intérieur des étages (1re personne).
 * Chargé après stockage.js, salles.js, progression.js, navigation.js, magasin.js, scene-*.js et tableau.js.
 */
const GalerieAccueil = (() => {
  const CLE_VUES = 'museum_2046_expos_vues';

  function creer() {
    const $ = (id) => document.getElementById(id);
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const JEUX = window.MUSEE_CONFIG?.pages?.jeux ?? 'gambling.html';
    const conteneur = $('scene-galerie');
    const { ETATS, nomCourt, lireSalles, prochaine } = TableauAccueil;

    let mode = 'tour';
    let courant = null;
    let visee = null;
    let vue = null;
    let jeton = 0;
    let affiche = '';
    let sans3d = false;

    const rideau = document.createElement('div');
    rideau.className = 'absolute inset-0 z-10 bg-[#0B0F17] pointer-events-none opacity-0 transition-opacity duration-300';
    const accord = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

    const donneesTour = (salles) => salles.map(({ salle, etat }) => ({
      numero: salle.number, era: salle.era, titre: nomCourt(salle), etat,
    }));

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
        bourse: Magasin.bilan(),
        pieces: salle.inventions.map((inv, k) => ({
          titre: inv.title,
          categorie: souvenir ? `VU À L'ÉTAGE ${inv.salleSource}` : inv.category,
          souvenir,
          sauve: !souvenir || suivi.resolue || suivi.souvenirs.includes(k),
        })),
      };
    }

    function nouveautes(salles) {
      const ouverts = salles.flatMap((s, i) => (s.etat === 'verrouillee' ? [] : [i]));
      const vus = Stockage.lire(CLE_VUES, [0]);
      Stockage.ecrire(CLE_VUES, ouverts);
      return ouverts.filter((i) => !vus.includes(i));
    }

    function entete() {
      const tour = mode === 'tour';
      const salle = SALLES[courant];
      $('titre-galerie').textContent = tour ? 'La tour du temps' : `Étage ${salle.number} · ${salle.era}`;
      $('aide-galerie').textContent = tour
        ? 'Un clic : l\'ascenseur y monte · second clic : énigme, puis étage · glisser : tourner'
        : ['ZQSD ou flèches : marcher · glisser : regarder · clic sur un panneau : l\'ouvrir', SceneEtage.aide].filter(Boolean).join(' · ');
      conteneur.setAttribute('aria-label', tour
        ? 'La tour du temps, cinq étages. Flèches haut et bas pour changer d\'étage, Entrée pour résoudre son énigme ou, une fois résolue, y entrer.'
        : `Intérieur de l'étage ${salle.number}, à la première personne. Flèches ou ZQSD pour marcher, touches 1 à 5 pour aller à une exposition, 6 pour la boutique, 7 pour les jeux, Entrée pour ouvrir, Échap pour revenir à la tour. Avancer dans le vide ramène aussi à la tour.`);
      $('galerie').classList.toggle('immersion', !tour);
      document.documentElement.classList.toggle('immersion', !tour);
      $('liens-tour').classList.toggle('hidden', !tour);
      $('btn-tour').classList.toggle('hidden', tour);
      $('commandes-tour').classList.toggle('hidden', !tour);
      $('commandes-etage').classList.toggle('hidden', tour);
      $('fiche-porte').classList.remove('hidden');
    }

    function boutonsPieces() {
      const { inventions } = SALLES[courant];
      const classe = 'h-9 min-w-[2.25rem] px-2 uppercase border-2 border-black bg-white hover:bg-stampAmber cursor-pointer';
      $('pieces-etage').innerHTML = [
        ...inventions.map((_inv, k) => `<button type="button" data-piece="${k}" aria-label="Aller à la pièce ${k + 1}" class="${classe}">${k + 1}</button>`),
        `<button type="button" data-piece="${inventions.length}" class="${classe}">Énigme</button>`,
        `<button type="button" data-piece="${inventions.length + 1}" class="${classe}">Boutique</button>`,
        `<button type="button" data-piece="${inventions.length + 2}" class="${classe}">Jeux</button>`,
      ].join('');
    }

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

      const rang = visee === null ? 0 : visee - salle.inventions.length;
      if (rang > 0) {
        const bourse = Magasin.bilan();
        $('porte-titre').textContent = rang === 1 ? 'La boutique du musée' : 'La salle des jeux';
        $('porte-detail').textContent = rang === 1
          ? `${bourse.solde} bons · ${bourse.possedees} sur ${bourse.total} cartes au classeur`
          : `${bourse.solde} bons à miser · aucun argent réel`;
        action.textContent = rang === 1 ? 'Ouvrir la boutique →' : 'Aller aux jeux →';
        return;
      }
      const piece = visee === null ? null : salle.inventions[visee];
      if (piece) {
        $('porte-titre').textContent = piece.title;
        const n = `${visee + 1} sur ${salle.inventions.length}`;
        $('porte-detail').textContent = piece.salleSource
          ? `Souvenir ${n} · sa date a été vue à l'étage ${piece.salleSource}`
          : [`Pièce ${n}`, piece.category].filter(Boolean).join(' · ');
      } else {
        $('porte-titre').textContent = `Étage ${salle.number} · ${nomCourt(salle)}`;
        $('porte-detail').textContent = visee === null
          ? 'Visitez les pièces ; au fond, le panneau rouvre l\'énigme.'
          : `${ETATS[etat].texte}${mesures}`;
      }
      action.textContent = `Revoir l'énigme ${salle.number} →`;
    }

    const voiler = (oui) => {
      rideau.classList.toggle('opacity-0', !oui);
      rideau.classList.toggle('opacity-100', oui);
    };

    function entrerEtage(i) {
      voiler(true);
      setTimeout(() => {
        if (!Progression.estVisitable(i)) {
          MuseeLoader.naviguer3D(`salle.html?salle=${SALLES[i].number}`, {
            titre: `ÉNIGME · SALLE ${SALLES[i].number}`,
          });
          return;
        }
        location.hash = `#etage-${SALLES[i].number}`;
        history.replaceState({ depuisTour: true }, '');
      }, calme ? 0 : 250);
    }

    function versTour() {
      voiler(true);
      if (history.state?.depuisTour) history.back();
      else location.hash = '#tour';
    }

    function lireAdresse() {
      const etage = location.hash.match(/^#etage-0([1-5])$/);
      if (etage) return { voulu: 'etage', i: Number(etage[1]) - 1 };
      if (!location.hash || location.hash === '#tour') return { voulu: 'tour' };
      return null;
    }

    const marges = () => ({
      haut: $('hud-haut').offsetTop + $('hud-haut').offsetHeight,
      bas: $('hud-bas').offsetParent ? $('hud-bas').offsetParent.clientHeight - $('hud-bas').offsetTop : 0,
    });

    const creerTour = (salles) => {
      const nouveaux = nouveautes(salles);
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
        if (vue) fiche();
      },
      onEntrer(i) {
        const { number, inventions } = SALLES[courant];
        if (i > inventions.length) {
          Navigation.memoriserJeu(`index.html#etage-${number}`);
          const dest = i === inventions.length + 1 ? 'boutique.html' : JEUX;
          MuseeLoader.naviguer2D(dest, {
            titre: i === inventions.length + 1 ? 'BOUTIQUE DU MUSÉE' : 'SALLE DES TIRAGES',
          });
          return;
        }
        const piece = i < inventions.length ? `#piece-${i + 1}` : '';
        MuseeLoader.naviguer3D(`salle.html?salle=${number}${piece}`, {
          titre: `SALLE ${number} · ARCHIVE 3D`,
        });
      },
      onSortir: versTour,
    });

    async function montrer(demande) {
      if (sans3d || !demande) return;
      const salles = lireSalles();
      let { voulu } = demande;
      if (voulu === 'etage') {
        courant = demande.i;
        if (!Progression.estVisitable(courant)) {
          voulu = 'tour';
          history.replaceState(null, '', '#tour');
        }
      }
      courant ??= Math.max(0, prochaine(salles));
      Navigation.memoriserJeu(voulu === 'etage' ? `index.html#etage-${SALLES[courant].number}` : 'index.html#tour');

      const cle = voulu === 'tour' ? 'tour' : `etage-${courant}`;
      if (vue && cle === affiche) {
        voiler(false);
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
      const cafe3d = MuseeLoader.ouvrir3D({
        titre: mode === 'tour' ? 'LA TOUR DU TEMPS' : `ÉTAGE ${SALLES[courant].number} · ${SALLES[courant].era}`,
        boisson: mode === 'tour' ? 'cappuccino' : 'espresso',
      });
      cafe3d.setProgress(30);

      try {
        const nouvelle = await (mode === 'tour' ? creerTour(salles) : creerEtage(salles));
        if (moi !== jeton) {
          nouvelle.detruire();
          cafe3d.close();
          return;
        }
        cafe3d.setProgress(85);
        conteneur.replaceChildren(nouvelle.element, rideau);
        vue = nouvelle;
        vue.demarrer(conteneur);
        fiche();
        vue.cadrer();
        if (mode === 'etage') conteneur.focus({ preventScroll: true });
        cafe3d.finish();
        requestAnimationFrame(() => voiler(false));
        setTimeout(() => voiler(false), 100);
      } catch (erreur) {
        cafe3d.close();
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
      const chiffre = e.code.match(/^(?:Digit|Numpad)([1-7])$/)?.[1];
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

      const suiviCommandes = new ResizeObserver(() => vue?.cadrer());
      ['hud-haut', 'hud-bas'].forEach((id) => suiviCommandes.observe($(id)));

      section.querySelectorAll('[data-marche]').forEach((bouton) => {
        const nom = bouton.dataset.marche;
        bouton.addEventListener('pointerdown', () => vue?.appuyer(nom));
        ['pointerup', 'pointerleave', 'pointercancel'].forEach((type) => {
          bouton.addEventListener(type, () => vue?.relacher?.(nom));
        });
        bouton.addEventListener('click', (e) => { if (e.detail === 0) vue?.pas(nom); });
      });
      section.querySelectorAll('[data-pivoter]').forEach((bouton) => {
        bouton.addEventListener('click', () => vue?.tourner(Number(bouton.dataset.pivoter)));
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

    brancher();

    return {
      lireAdresse,
      montrer,
      rafraichir(salles) {
        if (vue) {
          if (mode === 'tour') {
            vue.maj(donneesTour(salles));
            nouveautes(salles);
          } else {
            vue.maj(donneesEtage(salles, courant));
          }
        }
        fiche(salles);
      },
      refermer() {
        vue?.refermer();
        voiler(false);
      },
      reinitialiser() {
        Stockage.supprimer(CLE_VUES);
        vue?.detruire();
        vue = null;
        courant = 0;
        history.replaceState(null, '', '#tour');
      },
    };
  }

  return { creer };
})();
