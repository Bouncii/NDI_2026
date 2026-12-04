/**
 * La tour du temps, vue à la 3e personne (reprise de la maquette 4) : un étage par salle,
 * l'ascenseur emmène le visiteur à l'étage choisi. Y entrer ouvre la vue à la première personne.
 */
const SceneTour = (() => {
  const COTE = 7.2;
  const HAUT = 2.3; // hauteur d'un étage
  const ECART = 1.7; // les étages au-dessus du choix se soulèvent pour montrer son intérieur
  const PHI = Math.PI / 2.75; // inclinaison de la caméra
  const CAP = Math.PI / 4; // orientation de départ : on voit deux façades ouvertes
  const SOCLES = [[-0.3, 3.0], [0.8, 1.9], [1.9, 0.8], [3.0, -0.3]]; // près des façades, donc visibles

  // depart : étage d'où la cabine arrive (elle monte alors sous les yeux du visiteur).
  // marges() : place prise en haut et en bas par les commandes posées sur la vue.
  async function creer(etages, { calme, marges, nouveaux, choisi, depart, onChoisir, onEntrer }) {
    const THREE = await Commun.charger();
    const { NUIT, ENCRE, AMBRE, TEINTES, FORMES, ETATS, borner, police, mono, toile } = Commun;
    const a = Commun.atelier(THREE);
    const { rendu, aplat, imprime, contour, poser, boite } = a;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(NUIT);
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
    scene.add(new THREE.HemisphereLight(0xdbe7ff, 0x1a2238, 2.4));
    const soleil = new THREE.DirectionalLight(0xffffff, 1.3);
    soleil.position.set(8, 18, 14);
    scene.add(soleil);
    const mat = (couleur, options) => new THREE.MeshLambertMaterial({ color: couleur, ...options });

    const grille = new THREE.GridHelper(40, 40, 0x1e293b, 0x151d2c);
    grille.position.y = -0.52;
    scene.add(grille);
    contour(poser(scene, boite(COTE + 1, 0.5, COTE + 1), mat('#101724'), 0, -0.27, 0));

    // ----- L'ascenseur et son passager -----
    const sommet = etages.length * HAUT;
    const cage = new THREE.Group();
    cage.position.set(-COTE / 2 - 0.85, 0, COTE / 2 + 0.3);
    scene.add(cage);
    // Trois montants : celui de devant cacherait le passager.
    [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5]].forEach(([x, z]) => {
      poser(cage, boite(0.07, sommet + ECART, 0.07), mat('#475569'), x, (sommet + ECART) / 2 - 0.2, z);
    });
    const cabine = new THREE.Group();
    cage.add(cabine);
    const lueurCabine = mat(AMBRE, { emissive: AMBRE, emissiveIntensity: 0.5 });
    poser(cabine, boite(0.98, 0.1, 0.98), lueurCabine, 0, 0.05, 0);
    poser(cabine, boite(0.98, 0.1, 0.98), lueurCabine, 0, 1.55, 0);
    const vitre = poser(cabine, boite(0.96, 1.45, 0.96), mat('#93C5FD', { transparent: true, opacity: 0.16, depthWrite: false }), 0, 0.8, 0);
    contour(vitre, new THREE.LineBasicMaterial({ color: 0xfacc15 }));
    const visiteur = new THREE.Group();
    visiteur.position.y = 0.1;
    visiteur.scale.setScalar(1.15);
    cabine.add(visiteur);
    contour(poser(visiteur, new THREE.CapsuleGeometry(0.2, 0.42, 4, 12), mat('#F4F1EA'), 0, 0.42, 0), new THREE.LineBasicMaterial({ color: 0x000000 }));
    poser(visiteur, new THREE.SphereGeometry(0.19, 16, 12), mat('#F2C9A0'), 0, 0.99, 0);
    [-0.07, 0.07].forEach((x) => poser(visiteur, new THREE.SphereGeometry(0.028, 8, 8), aplat(ENCRE), x, 1.02, 0.18));
    visiteur.rotation.y = CAP;

    // ----- Les étages -----
    const cliquables = [];
    const flottants = [];
    const niveaux = etages.map((etage, i) => {
      const teinte = new THREE.Color(TEINTES[i]);
      const nuances = []; // [matière, couleur éteinte, couleur allumée]
      const nuance = (eteinte, allumee, options, fabrique = mat) => {
        const matiere = fabrique(eteinte, options);
        nuances.push([matiere, new THREE.Color(eteinte), new THREE.Color(allumee)]);
        return matiere;
      };
      const nuit = new THREE.Color(NUIT);

      const groupe = new THREE.Group();
      groupe.position.y = i * HAUT;
      groupe.userData.etage = i;
      scene.add(groupe);
      cliquables.push(groupe);

      const arete = new THREE.LineBasicMaterial({ color: 0x263247 });
      contour(poser(groupe, boite(COTE, 0.22, COTE), nuance('#141C2C', '#27344C'), 0, 0.11, 0), arete);
      const paroi = nuance('#0F1522', teinte.clone().lerp(nuit, 0.72));
      contour(poser(groupe, boite(0.2, HAUT - 0.22, COTE), paroi, -COTE / 2 + 0.1, HAUT / 2 + 0.11, 0), arete);
      contour(poser(groupe, boite(COTE, HAUT - 0.22, 0.2), paroi, 0, HAUT / 2 + 0.11, -COTE / 2 + 0.1), arete);

      const options = i === 4 ? { wireframe: true } : undefined;
      const materiaux = {
        teinte: nuance('#2A3447', teinte, options, aplat),
        sombre: nuance('#222B3D', '#94A3B8', options, aplat),
        clair: nuance('#2F3A50', '#FFFFFF', options, aplat),
      };
      const socle = nuance('#111827', '#475569');
      FORMES[i].forEach((forme, k) => {
        const [x, z] = SOCLES[k];
        contour(poser(groupe, boite(0.8, 0.45, 0.8), socle, x, 0.45, z), arete);
        const objet = new THREE.Group();
        objet.position.set(x, 1.15, z);
        objet.scale.setScalar(1.55);
        const modele = new THREE.Group();
        objet.add(modele);
        groupe.add(objet);
        a.fabriquer(forme, modele, materiaux);
        flottants.push({ objet, y: 1.15, phase: i + k * 1.7 });
      });

      const cadenas = a.cadenas(groupe);
      cadenas.scale.setScalar(2);
      cadenas.position.set(2.6, 1.2, 2.6);

      // Cadre qui entoure l'étage choisi.
      const choix = new THREE.LineSegments(
        new THREE.EdgesGeometry(boite(COTE + 0.24, HAUT - 0.06, COTE + 0.24)),
        new THREE.LineBasicMaterial({ color: 0xffffff }),
      );
      choix.position.y = HAUT / 2;
      choix.visible = false;
      groupe.add(choix);

      // L'étiquette fait toujours face à la caméra, à droite de la tour.
      const canevas = toile(660, 210, (ctx) => dessinerEtiquette(ctx, etage, i));
      const etiquette = new THREE.Sprite(new THREE.SpriteMaterial({ map: a.texture(canevas), depthTest: false }));
      etiquette.scale.set(3.5, 1.11, 1);
      etiquette.userData.etage = i;
      scene.add(etiquette);
      cliquables.push(etiquette);

      const ouvert = etage.etat !== 'verrouillee';
      const neuf = nouveaux.includes(i);
      return {
        groupe, nuances, arete, teinte, cadenas, choix, canevas, etiquette, ouvert,
        resolu: etage.etat === 'resolue',
        // Un étage tout juste débloqué commence éteint, pour s'allumer sous les yeux.
        eclat: ouvert && !neuf ? 1 : 0,
        attente: neuf ? 1.1 : 0,
      };
    });

    // Le toit vitré.
    contour(
      poser(scene, boite(COTE + 0.2, 0.16, COTE + 0.2), mat('#64748B', { transparent: true, opacity: 0.35, depthWrite: false }), 0, sommet + ECART + 0.08, 0),
      new THREE.LineBasicMaterial({ color: 0x64748b }),
    );

    function dessinerEtiquette(ctx, etage, i) {
      const ouvert = etage.etat !== 'verrouillee';
      const couleur = ouvert ? TEINTES[i] : '#64748B';
      ctx.clearRect(0, 0, 660, 210);
      ctx.fillStyle = ENCRE;
      ctx.fillRect(6, 6, 648, 198);
      ctx.strokeStyle = couleur;
      ctx.lineWidth = 10;
      ctx.strokeRect(11, 11, 638, 188);
      ctx.textAlign = 'center';
      ctx.fillStyle = couleur;
      ctx.font = police(108);
      ctx.fillText(etage.numero, 112, 142);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = mono(48);
      ctx.fillText(etage.era, 220, 92, 410);
      ctx.fillStyle = ouvert ? couleur : '#94A3B8';
      ctx.font = mono(40);
      ctx.fillText(etage.etat === 'resolue' ? '✓ RÉSOLUE' : ETATS[etage.etat].texte, 220, 162, 410);
    }

    function teindre(niveau) {
      const t = niveau.eclat;
      niveau.nuances.forEach(([matiere, eteinte, allumee]) => matiere.color.lerpColors(eteinte, allumee, t));
      niveau.arete.color.set(0x263247).lerp(niveau.teinte, t);
      // Allumé, un étage garde son cadenas tant que son énigme n'est pas résolue.
      const ferme = niveau.resolu ? 1 - t : 1;
      niveau.cadenas.visible = ferme > 0.02;
      niveau.cadenas.scale.setScalar(Math.max(0.001, 2 * ferme));
      niveau.cadenas.position.y = 1.2 + (1 - ferme) * 1.4;
    }
    niveaux.forEach(teindre);

    // ----- Caméra, choix d'un étage -----
    let cap = CAP;
    let capVise = CAP;
    let penche = PHI;
    let pencheVise = PHI;
    let courant = choisi;
    let hauteur = (calme ? courant : depart ?? courant) * HAUT + 0.1; // où se trouve la cabine
    let entree = null; // on s'approche de l'étage avant d'y entrer
    let refus = null;
    let temps = 0;
    let avant = performance.now();
    const milieu = (sommet + ECART) / 2 - 0.15;
    const vise = new THREE.Vector3();
    const droite = new THREE.Vector3();

    function marquer() {
      niveaux.forEach((n, i) => {
        n.choix.visible = i === courant;
        n.etiquette.scale.set(i === courant ? 4 : 3.5, i === courant ? 1.27 : 1.11, 1);
      });
    }

    function choisir(i) {
      if (entree) return;
      courant = borner(i, 0, etages.length - 1);
      marquer();
      onChoisir(courant);
    }

    function entrer(i) {
      if (entree) return;
      choisir(i);
      if (!niveaux[i].ouvert) {
        if (!calme) refus = { i, t: 0 };
        return;
      }
      if (calme) onEntrer(i);
      else entree = { i, t: 0 };
    }

    function animer() {
      const maintenant = performance.now();
      const pas = Math.min((maintenant - avant) / 1000, 0.1);
      avant = maintenant;
      temps += pas;
      const suivi = calme ? 1 : 1 - Math.exp(-pas * 5);

      cap += (capVise - cap) * suivi;
      penche += (pencheVise - penche) * suivi;
      hauteur += (courant * HAUT + 0.1 - hauteur) * (calme ? 1 : 1 - Math.exp(-pas * 3));
      cabine.position.y = hauteur;

      let part = 0;
      if (entree) {
        entree.t += pas;
        part = Math.min(1, entree.t / 0.75);
        if (part === 1 && !entree.fini) {
          entree.fini = true;
          onEntrer(entree.i);
        }
      }
      const doux = part * part * (3 - 2 * part);

      // On vise le milieu de l'ensemble ascenseur, tour, étiquettes ; en entrant, l'étage choisi.
      droite.set(Math.cos(cap), 0, -Math.sin(cap));
      vise.set(0, milieu, 0).addScaledVector(droite, 1.1 * (1 - doux));
      vise.y += (courant * HAUT + 1.1 - milieu) * doux;
      camera.position.set(
        vise.x + 40 * Math.sin(penche) * Math.sin(cap),
        vise.y + 40 * Math.cos(penche),
        vise.z + 40 * Math.sin(penche) * Math.cos(cap),
      );
      camera.lookAt(vise);
      const zoom = 1 + doux * 2.2;
      if (camera.zoom !== zoom) {
        camera.zoom = zoom;
        camera.updateProjectionMatrix();
      }

      niveaux.forEach((niveau, i) => {
        const place = i * HAUT + (i > courant ? ECART : 0);
        niveau.groupe.position.y += (place - niveau.groupe.position.y) * suivi;
        const cible = niveau.ouvert ? 1 : 0;
        if (niveau.attente > 0) {
          niveau.attente -= pas;
        } else if (niveau.eclat !== cible) {
          niveau.eclat = calme ? cible : borner(niveau.eclat + (cible ? 1 : -1) * pas * 0.8, 0, 1);
          teindre(niveau);
        }
        if (niveau.cadenas.visible && !calme) niveau.cadenas.rotation.y = temps * 0.9 + i;
        niveau.etiquette.position.set(0, niveau.groupe.position.y + 1.15, 0).addScaledVector(droite, COTE * 0.707 + 1.75);
        niveau.etiquette.visible = !entree;
      });
      if (refus) {
        refus.t += pas;
        niveaux[refus.i].cadenas.position.x = 2.6 + (refus.t < 0.45 ? Math.sin(refus.t * 40) * 0.18 : 0);
        if (refus.t >= 0.45) refus = null;
      }
      if (!calme) {
        flottants.forEach((f) => {
          f.objet.rotation.y += pas * 0.7;
          f.objet.position.y = f.y + Math.sin(temps * 1.8 + f.phase) * 0.05;
        });
      }
      rendu.render(scene, camera);
    }

    let conteneur = null;
    function cadrer() {
      if (!conteneur) return;
      const { clientWidth: l, clientHeight: h } = conteneur;
      if (!l || !h) return;
      rendu.setSize(l, h, false);
      // La tour entière et ses étiquettes tiennent entre les commandes, même sur écran étroit.
      const { haut, bas } = marges();
      const libre = Math.max(h * 0.4, h - haut - bas);
      const centre = Math.min(haut + libre / 2, h - libre / 2); // où tombe le milieu de la tour
      const parPixel = Math.max(17.4 / libre, 15.8 / l);
      camera.left = (-l / 2) * parPixel;
      camera.right = (l / 2) * parPixel;
      camera.top = centre * parPixel;
      camera.bottom = (centre - h) * parPixel;
      camera.updateProjectionMatrix();
    }

    // ----- Souris et doigt -----
    const rayon = new THREE.Raycaster();
    const pointeur = new THREE.Vector2();
    function toucher(evenement) {
      const cadre = rendu.domElement.getBoundingClientRect();
      pointeur.set(
        ((evenement.clientX - cadre.left) / cadre.width) * 2 - 1,
        -((evenement.clientY - cadre.top) / cadre.height) * 2 + 1,
      );
      rayon.setFromCamera(pointeur, camera);
      const vu = rayon.intersectObjects(cliquables, true).find((h) => h.object.isMesh || h.object.isSprite);
      let objet = vu?.object;
      while (objet && objet.userData.etage === undefined) objet = objet.parent;
      return objet ? objet.userData.etage : null;
    }

    let appui = null;
    const toile3d = rendu.domElement;
    // Glisser à l'horizontale fait tourner la tour ; à la verticale, la page défile.
    toile3d.style.touchAction = 'pan-y';
    toile3d.addEventListener('pointerdown', (e) => {
      appui = { x: e.clientX, y: e.clientY, parcours: 0 };
      toile3d.setPointerCapture(e.pointerId);
    });
    toile3d.addEventListener('pointermove', (e) => {
      if (!appui) {
        toile3d.style.cursor = toucher(e) === null ? '' : 'pointer';
        return;
      }
      const dx = e.clientX - appui.x;
      const dy = e.clientY - appui.y;
      appui.parcours += Math.abs(dx) + Math.abs(dy);
      appui.x = e.clientX;
      appui.y = e.clientY;
      if (appui.parcours > 6 && !entree) {
        // Les façades ouvertes restent visibles : on ne passe pas derrière la tour.
        capVise = borner(capVise - dx * 0.006, CAP - 0.7, CAP + 0.7);
        pencheVise = borner(pencheVise - dy * 0.004, 0.75, 1.35);
      }
    });
    toile3d.addEventListener('pointerup', (e) => {
      const clic = appui && appui.parcours <= 6;
      appui = null;
      if (!clic) return;
      const i = toucher(e);
      if (i === null) return;
      // Premier clic : l'ascenseur y monte. Second clic sur le même étage : on entre.
      if (i === courant) entrer(i);
      else choisir(i);
    });
    toile3d.addEventListener('pointercancel', () => { appui = null; });

    const tailles = new ResizeObserver(cadrer);
    // Hors de l'écran, on ne dessine rien.
    const visibilite = new IntersectionObserver(([visible]) => {
      avant = performance.now();
      rendu.setAnimationLoop(visible.isIntersecting ? animer : null);
    });
    marquer();
    niveaux.forEach((n, i) => { n.groupe.position.y = i * HAUT + (i > courant ? ECART : 0); });

    return {
      element: toile3d,
      demarrer(cible) {
        conteneur = cible;
        tailles.observe(conteneur);
        visibilite.observe(conteneur);
        cadrer();
        animer();
      },
      detruire() {
        tailles.disconnect();
        visibilite.disconnect();
        a.eteindre();
      },
      cadrer,
      choisir,
      entrer,
      tourner(sens) { capVise = borner(capVise + sens * 0.35, CAP - 0.7, CAP + 0.7); },
      maj(nouvelles) {
        nouvelles.forEach((etage, i) => {
          const niveau = niveaux[i];
          niveau.ouvert = etage.etat !== 'verrouillee';
          niveau.resolu = etage.etat === 'resolue';
          teindre(niveau);
          dessinerEtiquette(niveau.canevas.getContext('2d'), etage, i);
          niveau.etiquette.material.map.needsUpdate = true;
        });
      },
      // Retour par le bouton « précédent » du navigateur.
      refermer() {
        entree = null;
        refus = null;
      },
    };
  }

  return { creer };
})();
