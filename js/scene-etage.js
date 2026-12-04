/**
 * L'intérieur d'un étage, à la première personne : les quatre inventions de l'époque sont exposées,
 * le panneau du fond porte l'énigme. Cliquer sur une exposition ouvre l'énigme de la salle.
 * Derrière soi, l'ascenseur ramène à la tour.
 */
const SceneEtage = (() => {
  const DEMI_LARGEUR = 4;
  const HAUTEUR = 4.4;
  const ENTREE = 3;
  const FOND = -15;
  const MUR_ENTREE = 6;
  const OEIL = 1.7;
  const ALLEE = 2.2; // demi-largeur praticable : on ne marche pas dans les socles
  const MARCHE = 4.5; // unités par seconde
  const ROTATION = 1.9; // radians par seconde
  const DEPART = { x: 0, z: ENTREE, lacet: 0 };
  // Quatre pièces sur les côtés, puis l'énigme au fond : position et direction de regard.
  const PLACES = [
    { x: -DEMI_LARGEUR, z: -2.5, nx: 1, nz: 0 },
    { x: DEMI_LARGEUR, z: -5, nx: -1, nz: 0 },
    { x: -DEMI_LARGEUR, z: -8.5, nx: 1, nz: 0 },
    { x: DEMI_LARGEUR, z: -11, nx: -1, nz: 0 },
    { x: 0, z: FOND, nx: 0, nz: 1 },
  ];

  // marges() : place prise en haut et en bas par les commandes posées sur la vue.
  async function creer(etage, { calme, marges, onVisee, onEntrer, onSortir }) {
    const THREE = await Commun.charger();
    const { NUIT, ENCRE, AMBRE, TEINTES, FORMES, borner, police, mono, toile, cartelPiece, cartelEnigme } = Commun;
    const a = Commun.atelier(THREE);
    const { rendu, aplat, texture, imprime, contour, poser, plan, boite } = a;
    const { index } = etage;
    const teinte = new THREE.Color(TEINTES[index]);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(NUIT);
    scene.fog = new THREE.Fog(NUIT, 14, 34);
    const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 60);
    camera.rotation.order = 'YXZ';
    scene.add(camera);

    // ----- La galerie, de nuit -----
    function trame(fond, ligne, repetitionX, repetitionY) {
      const t = texture(toile(64, 64, (ctx) => {
        ctx.fillStyle = fond;
        ctx.fillRect(0, 0, 64, 64);
        ctx.fillStyle = ligne;
        ctx.fillRect(0, 0, 64, 2);
        ctx.fillRect(0, 0, 2, 64);
      }));
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repetitionX, repetitionY);
      return new THREE.MeshBasicMaterial({ map: t });
    }

    const longueur = MUR_ENTREE - FOND;
    const milieu = FOND + longueur / 2;
    const sol = poser(scene, plan(DEMI_LARGEUR * 2, longueur), trame('#0E1420', '#222E45', 8, longueur), 0, 0, milieu);
    sol.rotation.x = -Math.PI / 2;
    const mur = (largeur) => trame('#141C2D', '#202B42', largeur / 0.6, HAUTEUR / 0.6);
    [-1, 1].forEach((cote) => {
      poser(scene, plan(longueur, HAUTEUR), mur(longueur), cote * DEMI_LARGEUR, HAUTEUR / 2, milieu)
        .rotation.y = -cote * (Math.PI / 2);
      poser(scene, boite(0.06, 0.18, longueur), aplat(teinte), cote * (DEMI_LARGEUR - 0.03), 0.09, milieu);
    });
    poser(scene, plan(DEMI_LARGEUR * 2, HAUTEUR), mur(8), 0, HAUTEUR / 2, FOND);
    for (let z = ENTREE - 3; z > FOND; z -= 3.5) {
      poser(scene, boite(DEMI_LARGEUR * 2, 0.12, 0.12), aplat('#26344F'), 0, HAUTEUR, z);
    }

    // Frise au sol : on traverse l'époque, de son début à sa fin.
    poser(scene, plan(0.06, ENTREE - FOND - 3), aplat(teinte), 0, 0.005, (ENTREE + FOND + 3) / 2).rotation.x = -Math.PI / 2;
    const bornes = etage.era.match(/\d{4}/g) ?? [];
    [[bornes[0], -0.8], [bornes[1], FOND + 4]].forEach(([annee, z]) => {
      if (!annee) return;
      const marque = toile(512, 200, (ctx) => {
        ctx.fillStyle = NUIT;
        ctx.fillRect(40, 20, 432, 160);
        ctx.strokeStyle = TEINTES[index];
        ctx.lineWidth = 10;
        ctx.strokeRect(40, 20, 432, 160);
        ctx.fillStyle = TEINTES[index];
        ctx.font = police(120);
        ctx.fillText(annee, 256, 143);
      });
      poser(scene, plan(1.4, 0.55), imprime(marque, { transparent: true }), 0, 0.012, z).rotation.x = -Math.PI / 2;
    });

    // ----- Derrière soi : l'ascenseur -----
    const ascenseur = new THREE.Group();
    ascenseur.position.set(0, 0, MUR_ENTREE);
    ascenseur.rotation.y = Math.PI;
    ascenseur.userData.sortie = true;
    scene.add(ascenseur);
    poser(scene, plan(DEMI_LARGEUR * 2, HAUTEUR), mur(8), 0, HAUTEUR / 2, MUR_ENTREE).rotation.y = Math.PI;
    contour(poser(ascenseur, boite(2.9, 3.1, 0.06), aplat(AMBRE), 0, 1.55, 0.03));
    [-0.67, 0.67].forEach((x) => contour(poser(ascenseur, boite(1.3, 2.9, 0.06), aplat('#334155'), x, 1.45, 0.07)));
    const panneau = toile(768, 200, (ctx) => {
      ctx.fillStyle = ENCRE;
      ctx.fillRect(0, 0, 768, 200);
      ctx.strokeStyle = AMBRE;
      ctx.lineWidth = 10;
      ctx.strokeRect(8, 8, 752, 184);
      ctx.fillStyle = AMBRE;
      ctx.font = police(62);
      ctx.fillText('ASCENSEUR', 384, 90);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = mono(40);
      ctx.fillText('RETOUR À LA TOUR →', 384, 158);
    });
    poser(ascenseur, plan(2.5, 0.65), imprime(panneau), 0, 3.6, 0.04);

    // Halo de lumière derrière chaque exposition.
    const halo = texture(toile(256, 256, (ctx) => {
      const degrade = ctx.createRadialGradient(128, 128, 10, 128, 128, 126);
      degrade.addColorStop(0, 'rgba(255,255,255,1)');
      degrade.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = degrade;
      ctx.fillRect(0, 0, 256, 256);
    }));

    // ----- Les expositions -----
    const cliquables = [ascenseur];
    const flottants = [];
    const eclats = [];
    const cartels = [];

    function emplacement(i) {
      const p = PLACES[i];
      const groupe = new THREE.Group();
      groupe.position.set(p.x + p.nx * 0.02, 0, p.z + p.nz * 0.02);
      groupe.rotation.y = Math.atan2(p.nx, p.nz);
      groupe.userData.expo = i;
      scene.add(groupe);
      cliquables.push(groupe);
      const lueur = poser(groupe, plan(4.4, 4.6), new THREE.MeshBasicMaterial({
        map: halo, color: teinte, transparent: true, opacity: 0.3, depthWrite: false,
      }), 0, 2.3, 0.01);
      lueur.raycast = () => {};
      return groupe;
    }

    etage.pieces.forEach((piece, k) => {
      const groupe = emplacement(k);
      const efface = piece.souvenir && !piece.sauve;
      contour(poser(groupe, boite(2.96, 1.66, 0.08), aplat(teinte), 0, 2.8, 0.05));
      const canevas = toile(1140, 624, (ctx) => cartelPiece(ctx, piece, k, etage.pieces.length, TEINTES[index]));
      const matiere = imprime(canevas);
      poser(groupe, plan(2.84, 1.554), matiere, 0, 2.8, 0.095);
      cartels[k] = { canevas, matiere };

      const tapis = poser(groupe, plan(3.2, 1.9), aplat(teinte.clone().lerp(new THREE.Color(NUIT), 0.6)), 0, 0.008, 0.95);
      tapis.rotation.x = -Math.PI / 2;

      // La pièce en grand, sur son socle. Un souvenir effacé n'est qu'un fil de fer.
      const options = efface ? { wireframe: true } : undefined;
      const materiaux = {
        teinte: aplat(teinte, options),
        sombre: aplat('#94A3B8', options),
        clair: aplat('#FFFFFF', options),
      };
      contour(poser(groupe, boite(1.05, 0.85, 0.85), aplat('#334155'), 0, 0.425, 0.9), new THREE.LineBasicMaterial({ color: teinte }));
      const objet = new THREE.Group();
      objet.position.set(0, 1.42, 0.9);
      objet.scale.setScalar(1.75);
      const modele = new THREE.Group();
      objet.add(modele);
      groupe.add(objet);
      a.fabriquer(FORMES[index][k], modele, materiaux);
      flottants.push({ objet, y: 1.42, phase: k * 1.7 });
    });

    // L'énigme, au fond.
    const dernier = emplacement(etage.pieces.length);
    contour(poser(dernier, boite(4.56, 2.46, 0.08), aplat(teinte), 0, 2.25, 0.05));
    const canevasEnigme = toile(1140, 600, (ctx) => cartelEnigme(ctx, etage, TEINTES[index]));
    const matiereEnigme = imprime(canevasEnigme);
    poser(dernier, plan(4.4, 2.316), matiereEnigme, 0, 2.25, 0.095);

    // Étage des souvenirs : des fragments qui se détachent.
    if (index === 4) {
      for (let k = 0; k < 22; k += 1) {
        const eclat = poser(scene, plan(0.18 + (k % 3) * 0.08, 0.14 + (k % 4) * 0.05),
          aplat('#CBD5E1', { side: THREE.DoubleSide }),
          (k % 2 ? 1 : -1) * (2.4 + ((k * 7) % 11) * 0.13), 0.5 + ((k * 5) % 11) * 0.33, -1 - ((k * 13) % 29) * 0.45);
        eclat.rotation.set((k % 5) * 0.2 - 0.4, (k % 2 ? -1 : 1) * 0.5, (k % 7) * 0.3 - 0.9);
        eclat.raycast = () => {};
        eclats.push({ maille: eclat, y: eclat.position.y });
      }
    }

    // Voile noir au moment d'entrer dans l'énigme.
    const voile = poser(camera, plan(4, 4), aplat(NUIT, { transparent: true, opacity: 0, depthTest: false, fog: false }), 0, 0, -0.5);
    voile.renderOrder = 10;
    voile.visible = false;

    // ----- Déplacement à la première personne -----
    let { x, z, lacet } = DEPART;
    let tangage = 0; // regard vers le haut ou le bas
    let destination = null; // { x, z, lacet } atteint en glissant
    let entrant = null; // exposition dont on ouvre l'énigme
    let visee; // exposition regardée de près, ou null
    let foulee = 0;
    let temps = 0;
    let avant = performance.now();
    const commandes = new Set();

    // Distance de lecture : assez loin pour voir toute l'exposition, en largeur comme en hauteur
    // entre les commandes.
    let partLibre = 1;
    function recul(i) {
      const demiHauteur = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const enLargeur = (i === etage.pieces.length ? 2.5 : 1.75) / (demiHauteur * camera.aspect);
      const enHauteur = 1.95 / (demiHauteur * partLibre);
      return borner(Math.max(enLargeur, enHauteur), 3.6, 5.8);
    }
    function pointDeVue(i) {
      const p = PLACES[i];
      const d = recul(i);
      return { x: p.x + p.nx * d, z: p.z + p.nz * d, lacet: Math.atan2(p.nx, p.nz) };
    }

    const ecartAngle = (u, v) => Math.atan2(Math.sin(u - v), Math.cos(u - v));
    const dansLAllee = (vx, vz) => ({ x: borner(vx, -ALLEE, ALLEE), z: borner(vz, FOND + 3, ENTREE) });

    function glisser(suivi) {
      x += (destination.x - x) * suivi;
      z += (destination.z - z) * suivi;
      lacet += ecartAngle(destination.lacet, lacet) * suivi;
      tangage *= 1 - suivi;
      if (Math.hypot(destination.x - x, destination.z - z) < 0.03
        && Math.abs(ecartAngle(destination.lacet, lacet)) < 0.015) {
        ({ x, z, lacet } = destination);
        tangage = 0;
        destination = null;
      }
    }

    function aller(but) {
      if (entrant) return;
      commandes.clear();
      destination = { ...but };
      if (calme) glisser(1);
    }

    // i : 0 à 3 pour une pièce, 4 pour le panneau de l'énigme.
    function entrer(i) {
      if (entrant) return;
      if (calme) {
        onEntrer(i);
        return;
      }
      aller(pointDeVue(i));
      entrant = { i, t: 0, recul: recul(i) };
    }

    function chercherVisee() {
      const nx = -Math.sin(lacet);
      const nz = -Math.cos(lacet);
      let choix = null;
      let meilleur = Infinity;
      PLACES.forEach((p, i) => {
        const dx = p.x - x;
        const dz = p.z - z;
        const distance = Math.hypot(dx, dz);
        const face = (dx * nx + dz * nz) / distance;
        if (distance < 6.2 && face > 0.62 && distance - 3 * face < meilleur) {
          meilleur = distance - 3 * face;
          choix = i;
        }
      });
      if (choix !== visee) {
        visee = choix;
        onVisee(choix);
      }
    }

    function animer() {
      const maintenant = performance.now();
      const pas = Math.min((maintenant - avant) / 1000, 0.1);
      avant = maintenant;
      temps += pas;
      let bouge = false;

      if (destination) {
        const depuis = [x, z];
        glisser(1 - Math.exp(-pas * 4.5));
        bouge = Math.hypot(x - depuis[0], z - depuis[1]) > pas * 0.6;
      } else if (entrant) {
        // On s'avance, l'écran s'assombrit, l'énigme s'ouvre.
        entrant.t += pas;
        const p = PLACES[entrant.i];
        const part = Math.min(1, entrant.t / 0.65);
        const d = entrant.recul - part * (entrant.recul - 2.4);
        x = p.x + p.nx * d;
        z = p.z + p.nz * d;
        voile.visible = true;
        voile.material.opacity = part * part;
        if (part === 1 && !entrant.fini) {
          entrant.fini = true;
          onEntrer(entrant.i);
        }
      } else if (commandes.size) {
        if (commandes.has('gauche')) lacet += ROTATION * pas;
        if (commandes.has('droite')) lacet -= ROTATION * pas;
        const sens = (commandes.has('avant') ? 1 : 0) - (commandes.has('arriere') ? 1 : 0);
        if (sens) {
          ({ x, z } = dansLAllee(x - Math.sin(lacet) * sens * MARCHE * pas, z - Math.cos(lacet) * sens * MARCHE * pas));
          bouge = true;
        }
      }

      if (bouge && !calme) foulee += pas * 9;
      camera.position.set(x, OEIL + Math.sin(foulee) * 0.035, z);
      camera.rotation.set(tangage, lacet, 0);

      if (!calme) {
        flottants.forEach((f) => {
          f.objet.rotation.y += pas * 0.6;
          f.objet.position.y = f.y + Math.sin(temps * 1.8 + f.phase) * 0.04;
        });
        eclats.forEach((e, k) => { e.maille.position.y = e.y + Math.sin(temps * 0.9 + k) * 0.12; });
      }
      if (!entrant) chercherVisee();
      rendu.render(scene, camera);
    }

    let conteneur = null;
    function cadrer() {
      if (!conteneur) return;
      const { clientWidth: l, clientHeight: h } = conteneur;
      if (!l || !h) return;
      rendu.setSize(l, h, false);
      camera.aspect = l / h;
      // Sur écran étroit, on ouvre l'angle.
      camera.fov = Math.max(62, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(0.46) / camera.aspect)));
      // Le regard se centre au milieu de la place laissée par les commandes.
      const { haut, bas } = marges();
      partLibre = borner((h - haut - bas) / h, 0.45, 1);
      camera.setViewOffset(l, h, 0, (bas - haut) / 2, l, h);
      camera.updateProjectionMatrix();
    }

    // ----- Souris et doigt -----
    const rayon = new THREE.Raycaster();
    const pointeur = new THREE.Vector2();
    // Ce qui est sous le pointeur : une exposition, l'ascenseur, le sol, ou rien.
    function toucher(evenement) {
      const cadre = rendu.domElement.getBoundingClientRect();
      pointeur.set(
        ((evenement.clientX - cadre.left) / cadre.width) * 2 - 1,
        -((evenement.clientY - cadre.top) / cadre.height) * 2 + 1,
      );
      rayon.setFromCamera(pointeur, camera);
      const vu = rayon.intersectObjects([...cliquables, sol], true).find((h) => h.object.isMesh);
      if (!vu) return null;
      if (vu.object === sol) return { point: vu.point };
      let objet = vu.object;
      while (objet && objet.userData.expo === undefined && !objet.userData.sortie) objet = objet.parent;
      if (!objet) return null;
      return objet.userData.sortie ? { sortie: true } : { expo: objet.userData.expo };
    }

    let appui = null;
    const toile3d = rendu.domElement;
    toile3d.style.touchAction = 'none';
    toile3d.addEventListener('pointerdown', (e) => {
      appui = { x: e.clientX, y: e.clientY, parcours: 0 };
      toile3d.setPointerCapture(e.pointerId);
    });
    toile3d.addEventListener('pointermove', (e) => {
      if (!appui) {
        const vu = toucher(e);
        toile3d.style.cursor = vu && !vu.point ? 'pointer' : '';
        return;
      }
      const dx = e.clientX - appui.x;
      const dy = e.clientY - appui.y;
      appui.parcours += Math.abs(dx) + Math.abs(dy);
      appui.x = e.clientX;
      appui.y = e.clientY;
      if (appui.parcours > 6 && !entrant) {
        destination = null;
        lacet += dx * 0.005;
        tangage = borner(tangage + dy * 0.004, -0.5, 0.5);
      }
    });
    toile3d.addEventListener('pointerup', (e) => {
      const clic = appui && appui.parcours <= 6;
      appui = null;
      if (!clic || entrant) return;
      const vu = toucher(e);
      if (!vu) return;
      if (vu.sortie) onSortir();
      else if (vu.expo !== undefined) entrer(vu.expo);
      else aller({ ...dansLAllee(vu.point.x, vu.point.z), lacet });
    });
    toile3d.addEventListener('pointercancel', () => { appui = null; });

    const tailles = new ResizeObserver(cadrer);
    const visibilite = new IntersectionObserver(([visible]) => {
      avant = performance.now();
      rendu.setAnimationLoop(visible.isIntersecting ? animer : null);
    });

    function placer(but) {
      ({ x, z, lacet } = but);
      tangage = 0;
      destination = null;
      chercherVisee();
    }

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
      maj(nouvelles) {
        nouvelles.pieces.forEach((piece, k) => {
          cartelPiece(cartels[k].canevas.getContext('2d'), piece, k, nouvelles.pieces.length, TEINTES[index]);
          cartels[k].matiere.map.needsUpdate = true;
        });
        cartelEnigme(canevasEnigme.getContext('2d'), nouvelles, TEINTES[index]);
        matiereEnigme.map.needsUpdate = true;
      },
      cadrer,
      aller: (i) => aller(pointDeVue(i)),
      entrer,
      revenirEntree: () => aller(DEPART),
      appuyer(nom) {
        if (entrant) return;
        destination = null;
        commandes.add(nom);
      },
      relacher: (nom) => { commandes.delete(nom); },
      toutRelacher: () => { commandes.clear(); },
      // Un seul pas, pour les boutons activés au clavier.
      pas(nom) {
        const but = destination ?? { x, z, lacet };
        if (nom === 'gauche') aller({ ...but, lacet: but.lacet + Math.PI / 6 });
        else if (nom === 'droite') aller({ ...but, lacet: but.lacet - Math.PI / 6 });
        else {
          const sens = nom === 'avant' ? 1.4 : -1.4;
          aller({ ...dansLAllee(but.x - Math.sin(but.lacet) * sens, but.z - Math.cos(but.lacet) * sens), lacet: but.lacet });
        }
      },
      // Retour par le bouton « précédent » du navigateur : on retrouve l'exposition.
      refermer() {
        const i = entrant?.i;
        entrant = null;
        commandes.clear();
        voile.visible = false;
        if (i !== undefined) placer(pointDeVue(i));
      },
    };
  }

  return { creer };
})();
