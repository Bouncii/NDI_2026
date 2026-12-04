/**
 * L'intérieur d'un étage, à la première personne, fidèle à l'étage vu dans la tour : un plancher
 * carré, deux murs qui portent les expositions, et les deux autres côtés ouverts sur le vide.
 * Avancer dans le vide, ou prendre l'ascenseur, ramène à la vue de la tour. Deux pupitres, devant
 * le visiteur à son arrivée, mènent à la boutique et à la salle des jeux.
 */
const SceneEtage = (() => {
  const DEMI = 7; // demi-côté du plancher
  const HAUTEUR = 4.4;
  const OEIL = 1.7;
  const MARCHE = 4.5; // unités par seconde
  const ROTATION = 1.9; // radians par seconde
  const MIN = -DEMI + 2.2; // le long des deux murs : on ne marche pas dans les socles
  const MAX = DEMI + 0.8;
  const BORD = DEMI + 0.25; // au-delà, plus de plancher
  const DEPART = { x: 5.2, z: 5.2, lacet: Math.PI / 4 }; // près du vide, face à l'angle des murs
  const COIN = -DEMI + 1.65; // le panneau de l'énigme barre l'angle
  // Pupitres bas, à gauche et à droite de l'arrivée : sous la ligne des cartels, ils ne cachent rien.
  const PANNEAUX = [
    { x: 0.37, z: 3.91, nx: 0.966, nz: 0.259, titre: 'BOUTIQUE', sous: 'CARTES D’INVENTION', fond: '#FACC15', encre: '#000000' },
    { x: 3.91, z: 0.37, nx: 0.259, nz: 0.966, titre: 'JEUX', sous: 'MISEZ VOS BONS', fond: '#B91C1C', encre: '#FFFFFF' },
  ];
  // Deux pièces sur le mur de gauche, deux sur celui du fond, l'énigme dans l'angle, puis les panneaux.
  const PLACES = [
    { x: -DEMI, z: 3.2, nx: 1, nz: 0 },
    { x: -DEMI, z: -1.4, nx: 1, nz: 0 },
    { x: -1.4, z: -DEMI, nx: 0, nz: 1 },
    { x: 3.2, z: -DEMI, nx: 0, nz: 1 },
    { x: COIN, z: COIN, nx: Math.SQRT1_2, nz: Math.SQRT1_2 },
    ...PANNEAUX,
  ];

  // marges() : place prise en haut et en bas par les commandes posées sur la vue.
  async function creer(etage, { calme, marges, onVisee, onEntrer, onSortir }) {
    const THREE = await Commun.charger();
    const { NUIT, ENCRE, AMBRE, TEINTES, FORMES, borner, police, mono, toile, cartelPiece, cartelEnigme } = Commun;
    const a = Commun.atelier(THREE);
    const { rendu, aplat, texture, imprime, contour, poser, plan, boite } = a;
    const { index } = etage;
    const teinte = new THREE.Color(TEINTES[index]);
    const nuit = new THREE.Color(NUIT);
    const melange = (part) => teinte.clone().lerp(nuit, part);
    const trait = (couleur, options) => new THREE.LineBasicMaterial({ color: couleur, ...options });

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(NUIT);
    scene.fog = new THREE.Fog(NUIT, 18, 52);
    const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 90);
    camera.rotation.order = 'YXZ';
    scene.add(camera);

    // ----- Le plancher et les deux murs, aux couleurs de l'étage dans la tour -----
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

    const arete = trait(teinte);
    contour(poser(scene, boite(DEMI * 2, 0.4, DEMI * 2), aplat('#101724'), 0, -0.21, 0), arete);
    const sol = poser(scene, plan(DEMI * 2, DEMI * 2), trame('#182235', '#27344C', DEMI * 2, DEMI * 2), 0, 0, 0);
    sol.rotation.x = -Math.PI / 2;

    const mur = trame(melange(0.9).getStyle(), melange(0.8).getStyle(), (DEMI * 2) / 0.7, HAUTEUR / 0.7);
    contour(poser(scene, boite(0.3, HAUTEUR, DEMI * 2 + 0.3), aplat(melange(0.95)), -DEMI - 0.16, HAUTEUR / 2, -0.15), arete);
    contour(poser(scene, boite(DEMI * 2, HAUTEUR, 0.3), aplat(melange(0.95)), 0, HAUTEUR / 2, -DEMI - 0.16), arete);
    poser(scene, plan(DEMI * 2, HAUTEUR), mur, -DEMI, HAUTEUR / 2, 0).rotation.y = Math.PI / 2;
    poser(scene, plan(DEMI * 2, HAUTEUR), mur, 0, HAUTEUR / 2, -DEMI);
    poser(scene, boite(0.06, 0.18, DEMI * 2), aplat(teinte), -DEMI + 0.03, 0.09, 0);
    poser(scene, boite(DEMI * 2, 0.18, 0.06), aplat(teinte), 0, 0.09, -DEMI + 0.03);
    // Le bord du plancher, côté vide.
    poser(scene, boite(0.16, 0.04, DEMI * 2), aplat(teinte), DEMI - 0.08, 0.02, 0);
    poser(scene, boite(DEMI * 2, 0.04, 0.16), aplat(teinte), 0, 0.02, DEMI - 0.08);

    // Frise au sol, de l'entrée vers l'angle : on traverse l'époque, de son début à sa fin.
    const aPlat = (maille, cap) => { maille.rotation.set(-Math.PI / 2, 0, cap); return maille; };
    aPlat(poser(scene, plan(0.06, 5.4), aplat(teinte), 0.3, 0.006, 0.3), Math.PI / 4);
    const bornes = etage.era.match(/\d{4}/g) ?? [];
    [[bornes[0], 2.7], [bornes[1], -2.3]].forEach(([annee, d]) => {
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
      aPlat(poser(scene, plan(1.4, 0.55), imprime(marque, { transparent: true }), d, 0.012, d), Math.PI / 4);
    });

    // ----- Le vide : les autres étages de la tour, le sol très loin, des poussières -----
    const grille = new THREE.GridHelper(90, 45, 0x1e293b, 0x151d2c);
    grille.position.y = -5.5 * (index + 1) - 3;
    scene.add(grille);
    for (let k = 0; k < 5; k += 1) {
      if (k === index) continue;
      const autre = new THREE.LineSegments(
        new THREE.EdgesGeometry(boite(DEMI * 2, 0.4, DEMI * 2)),
        trait(k < index ? TEINTES[k] : '#475569', { transparent: true, opacity: 0.45 }),
      );
      autre.position.y = k < index ? -5.5 * (index - k) : HAUTEUR + 3.5 + 5.5 * (k - index - 1);
      scene.add(autre);
    }
    // Positions tirées d'une suite fixe : le même ciel à chaque visite.
    const suite = (k, graine) => ((Math.sin(k * graine) * 43758.5453) % 1 + 1) % 1;
    const points = [];
    for (let k = 1; k <= 420; k += 1) {
      const angle = suite(k, 12.9898) * Math.PI * 2;
      const loin = 13 + suite(k, 78.233) * 30;
      points.push(Math.cos(angle) * loin, -16 + suite(k, 39.425) * 30, Math.sin(angle) * loin);
    }
    const poussieres = new THREE.Points(
      new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(points, 3)),
      new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.11 }),
    );
    scene.add(poussieres);

    // « Le vide » peint au bord des deux côtés ouverts : cliquer ou avancer ramène à la tour.
    const panneauVide = toile(1280, 200, (ctx) => {
      ctx.fillStyle = NUIT;
      ctx.fillRect(0, 0, 1280, 200);
      ctx.strokeStyle = AMBRE;
      ctx.lineWidth = 10;
      ctx.strokeRect(8, 8, 1264, 184);
      ctx.fillStyle = AMBRE;
      ctx.font = police(62);
      ctx.fillText('▲ LE VIDE : RETOUR À LA TOUR ▲', 640, 122);
    });
    const matiereVide = imprime(panneauVide);
    const sorties = [[DEMI - 0.85, 0, -Math.PI / 2], [0, DEMI - 0.85, Math.PI]].map(([x, z, cap]) => {
      const dalle = aPlat(poser(scene, plan(5.2, 0.81), matiereVide, x, 0.03, z), cap);
      dalle.userData.sortie = true;
      return dalle;
    });

    // Et en suspens devant les murs, pour qui se retourne.
    const appel = toile(1024, 320, (ctx) => {
      ctx.strokeStyle = AMBRE;
      ctx.lineWidth = 8;
      ctx.setLineDash([36, 22]);
      ctx.strokeRect(10, 10, 1004, 300);
      ctx.fillStyle = AMBRE;
      ctx.font = police(110);
      ctx.fillText('LE VIDE', 512, 150);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = mono(44);
      ctx.fillText('AVANCEZ : RETOUR À LA TOUR →', 512, 250);
    });
    const suspendu = poser(scene, plan(5.4, 1.69), imprime(appel, { transparent: true, fog: false }), DEMI + 3, 2.1, DEMI + 3);
    suspendu.rotation.y = -3 * (Math.PI / 4);
    suspendu.userData.sortie = true;
    sorties.push(suspendu);

    // L'ascenseur de la tour, au bord du plancher.
    const ascenseur = new THREE.Group();
    ascenseur.position.set(-DEMI + 1.3, 0, DEMI + 0.75);
    ascenseur.rotation.y = Math.PI;
    ascenseur.userData.sortie = true;
    scene.add(ascenseur);
    [[-1.15, -0.55], [1.15, -0.55], [1.15, 0.55]].forEach(([x, z]) => {
      poser(ascenseur, boite(0.08, 26, 0.08), aplat('#475569'), x, -4, z);
    });
    [0.04, 2.9].forEach((y) => contour(poser(ascenseur, boite(2.3, 0.12, 1.2), aplat(AMBRE), 0, y, 0)));
    contour(
      poser(ascenseur, boite(2.26, 2.74, 1.16), aplat('#93C5FD', { transparent: true, opacity: 0.14, depthWrite: false }), 0, 1.47, 0),
      trait(0xfacc15),
    );
    const enseigne = toile(768, 200, (ctx) => {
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
    poser(ascenseur, plan(2.3, 0.6), imprime(enseigne), 0, 3.35, 0.6);

    // ----- Les expositions -----
    // Halo de lumière derrière chacune.
    const halo = texture(toile(256, 256, (ctx) => {
      const degrade = ctx.createRadialGradient(128, 128, 10, 128, 128, 126);
      degrade.addColorStop(0, 'rgba(255,255,255,1)');
      degrade.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = degrade;
      ctx.fillRect(0, 0, 256, 256);
    }));
    const cliquables = [ascenseur, ...sorties];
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
      const lueur = poser(groupe, plan(4.4, 4.4), new THREE.MeshBasicMaterial({
        map: halo, color: teinte, transparent: true, opacity: 0.3, depthWrite: false,
      }), 0, 2.2, 0.01);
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

      const tapis = poser(groupe, plan(3.2, 1.9), aplat(melange(0.6)), 0, 0.008, 0.95);
      tapis.rotation.x = -Math.PI / 2;

      // La pièce en grand, sur son socle. Un souvenir effacé n'est qu'un fil de fer.
      const options = efface ? { wireframe: true } : undefined;
      const materiaux = {
        teinte: aplat(teinte, options),
        sombre: aplat('#94A3B8', options),
        clair: aplat('#FFFFFF', options),
      };
      contour(poser(groupe, boite(1.05, 0.85, 0.85), aplat('#475569'), 0, 0.425, 0.9), trait(teinte));
      const objet = new THREE.Group();
      objet.position.set(0, 1.42, 0.9);
      objet.scale.setScalar(1.75);
      const modele = new THREE.Group();
      objet.add(modele);
      groupe.add(objet);
      a.fabriquer(FORMES[index][k], modele, materiaux);
      flottants.push({ objet, y: 1.42, phase: k * 1.7 });
    });

    // L'énigme, dans l'angle.
    const dernier = emplacement(etage.pieces.length);
    contour(poser(dernier, boite(4.56, 2.46, 0.08), aplat(teinte), 0, 2.25, 0.05));
    const canevasEnigme = toile(1140, 600, (ctx) => cartelEnigme(ctx, etage, TEINTES[index]));
    const matiereEnigme = imprime(canevasEnigme);
    poser(dernier, plan(4.4, 2.316), matiereEnigme, 0, 2.25, 0.095);

    // ----- La boutique et les jeux -----
    function dessinerPanneau(ctx, panneau, bourse) {
      const { width: L, height: H } = ctx.canvas;
      ctx.fillStyle = panneau.fond;
      ctx.fillRect(0, 0, L, H);
      ctx.strokeStyle = ENCRE;
      ctx.lineWidth = 22;
      ctx.strokeRect(11, 11, L - 22, H - 22);
      ctx.textAlign = 'center';
      ctx.fillStyle = panneau.encre;
      ctx.font = police(104);
      ctx.fillText(panneau.titre, L / 2, 168, L - 80);
      ctx.font = mono(40);
      ctx.fillText(panneau.sous, L / 2, 246);
      ctx.font = police(78);
      ctx.fillText(`${bourse.solde} BONS`, L / 2, 362, L - 80);
      ctx.fillStyle = ENCRE;
      ctx.fillRect(90, 412, L - 180, 80);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = mono(40);
      ctx.fillText('CLIQUEZ : ENTRER →', L / 2, 466);
    }

    const panneaux = PANNEAUX.map((panneau, k) => {
      const groupe = new THREE.Group();
      groupe.position.set(panneau.x, 0, panneau.z);
      groupe.rotation.y = Math.atan2(panneau.nx, panneau.nz);
      groupe.scale.setScalar(0.75);
      groupe.userData.expo = etage.pieces.length + 1 + k;
      scene.add(groupe);
      cliquables.push(groupe);
      const tapis = aPlat(poser(groupe, plan(1.9, 1.2), aplat(panneau.fond, { transparent: true, opacity: 0.2, depthWrite: false }), 0, 0.012, 0.2), 0);
      tapis.raycast = () => {}; // cliquer le sol devant fait marcher
      contour(poser(groupe, boite(0.8, 0.06, 0.5), aplat('#475569'), 0, 0.03, 0), trait(panneau.fond));
      poser(groupe, boite(0.12, 0.5, 0.12), aplat('#475569'), 0, 0.3, -0.12);
      // La plaque est inclinée vers le regard.
      const plaque = new THREE.Group();
      plaque.position.set(0, 0.8, 0);
      plaque.rotation.x = -0.22;
      groupe.add(plaque);
      contour(poser(plaque, boite(1.7, 1.21, 0.08), aplat(ENCRE)), trait(panneau.fond));
      const canevas = toile(768, 540, (ctx) => dessinerPanneau(ctx, panneau, etage.bourse));
      const matiere = imprime(canevas);
      poser(plaque, plan(1.6, 1.125), matiere, 0, 0, 0.045);
      return { panneau, canevas, matiere };
    });

    // Étage des souvenirs : des fragments qui se détachent des murs et partent dans le vide.
    if (index === 4) {
      for (let k = 0; k < 26; k += 1) {
        const eclat = poser(scene, plan(0.18 + (k % 3) * 0.08, 0.14 + (k % 4) * 0.05),
          aplat('#CBD5E1', { side: THREE.DoubleSide }),
          -4 + suite(k + 1, 12.9898) * 15, 0.5 + suite(k + 1, 78.233) * 4.5, -4 + suite(k + 1, 39.425) * 15);
        eclat.rotation.set((k % 5) * 0.2 - 0.4, (k % 2 ? -1 : 1) * 0.5, (k % 7) * 0.3 - 0.9);
        eclat.raycast = () => {};
        eclats.push({ maille: eclat, y: eclat.position.y });
      }
    }

    // Voile noir au moment d'entrer dans une fiche, ou de tomber dans le vide.
    const voile = poser(camera, plan(4, 4), aplat(NUIT, { transparent: true, opacity: 0, depthTest: false, fog: false }), 0, 0, -0.5);
    voile.renderOrder = 10;
    voile.visible = false;

    // ----- Déplacement à la première personne -----
    let { x, z, lacet } = DEPART;
    let tangage = 0; // regard vers le haut ou le bas
    let destination = null; // { x, z, lacet } atteint en glissant
    let entrant = null; // exposition dont on ouvre la fiche
    let chute = null; // on a quitté le plancher
    let visee; // exposition regardée de près, ou null
    let foulee = 0;
    let temps = 0;
    let avant = performance.now();
    const commandes = new Set();
    const occupe = () => entrant || chute;

    // Distance de lecture : assez loin pour voir toute l'exposition, en largeur comme en hauteur
    // entre les commandes.
    let partLibre = 1;
    function recul(i) {
      const demiHauteur = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      // Un pupitre, plus bas que le regard, se lit d'un peu loin pour rester au-dessus des commandes.
      if (i > etage.pieces.length) return borner(0.8 / (demiHauteur * camera.aspect), 4, 5);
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
    // On reste sur le plancher, et on contourne le pied des panneaux.
    const dansLaSalle = (vx, vz) => {
      let px = borner(vx, MIN, MAX);
      let pz = borner(vz, MIN, MAX);
      PANNEAUX.forEach((p) => {
        const d = Math.hypot(px - p.x, pz - p.z);
        if (d >= 0.85) return;
        const [ux, uz] = d > 0.01 ? [(px - p.x) / d, (pz - p.z) / d] : [p.nx, p.nz];
        px = p.x + ux * 0.85;
        pz = p.z + uz * 0.85;
      });
      return { x: px, z: pz };
    };

    function tomber() {
      commandes.clear();
      destination = null;
      chute = { t: 0, fini: calme };
      if (calme) onSortir();
    }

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
      if (occupe()) return;
      commandes.clear();
      destination = { ...but };
      if (calme) {
        glisser(1);
        if (x > BORD || z > BORD) tomber();
      }
    }

    // i : 0 à 3 pour une pièce, 4 pour l'énigme, 5 pour la boutique, 6 pour les jeux.
    function entrer(i) {
      if (occupe()) return;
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
        const seuil = i > etage.pieces.length ? 0.92 : 0.62;
        if (distance < 6.2 && face > seuil && distance - 3 * face < meilleur) {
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
        // On s'avance, l'écran s'assombrit, la fiche s'ouvre.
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
      } else if (chute) {
        chute.t += pas;
        const part = Math.min(1, chute.t / 0.7);
        voile.visible = true;
        voile.material.opacity = part * part;
        if (part === 1 && !chute.fini) {
          chute.fini = true;
          onSortir();
        }
      } else if (commandes.size) {
        if (commandes.has('gauche')) lacet += ROTATION * pas;
        if (commandes.has('droite')) lacet -= ROTATION * pas;
        const sens = (commandes.has('avant') ? 1 : 0) - (commandes.has('arriere') ? 1 : 0);
        if (sens) {
          ({ x, z } = dansLaSalle(x - Math.sin(lacet) * sens * MARCHE * pas, z - Math.cos(lacet) * sens * MARCHE * pas));
          bouge = true;
        }
      }
      if (!occupe() && (x > BORD || z > BORD)) tomber();

      if (bouge && !calme) foulee += pas * 9;
      const enfonce = chute && !calme ? chute.t * chute.t * 9 : 0;
      camera.position.set(x, OEIL + Math.sin(foulee) * 0.035 - enfonce, z);
      camera.rotation.set(tangage, lacet, 0);

      if (!calme) {
        flottants.forEach((f) => {
          f.objet.rotation.y += pas * 0.6;
          f.objet.position.y = f.y + Math.sin(temps * 1.8 + f.phase) * 0.04;
        });
        eclats.forEach((e, k) => { e.maille.position.y = e.y + Math.sin(temps * 0.9 + k) * 0.12; });
        poussieres.rotation.y += pas * 0.008;
      }
      if (!occupe()) chercherVisee();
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
    // Ce qui est sous le pointeur : une exposition, une sortie, le sol, ou rien.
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
      if (appui.parcours > 6 && !occupe()) {
        destination = null;
        lacet += dx * 0.005;
        tangage = borner(tangage + dy * 0.004, -0.5, 0.5);
      }
    });
    toile3d.addEventListener('pointerup', (e) => {
      const clic = appui && appui.parcours <= 6;
      appui = null;
      if (!clic || occupe()) return;
      const vu = toucher(e);
      if (!vu) return;
      if (vu.sortie) onSortir();
      else if (vu.expo !== undefined) entrer(vu.expo);
      else aller({ ...dansLaSalle(vu.point.x, vu.point.z), lacet });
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
        panneaux.forEach(({ panneau, canevas, matiere }) => {
          dessinerPanneau(canevas.getContext('2d'), panneau, nouvelles.bourse);
          matiere.map.needsUpdate = true;
        });
      },
      cadrer,
      aller: (i) => aller(pointDeVue(i)),
      entrer,
      revenirEntree: () => aller(DEPART),
      appuyer(nom) {
        if (occupe()) return;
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
          aller({ ...dansLaSalle(but.x - Math.sin(but.lacet) * sens, but.z - Math.cos(but.lacet) * sens), lacet: but.lacet });
        }
      },
      // Retour par le bouton « précédent » du navigateur : on retrouve l'exposition ou l'entrée.
      refermer() {
        const i = entrant?.i;
        const tombe = Boolean(chute);
        entrant = null;
        chute = null;
        commandes.clear();
        voile.visible = false;
        if (i !== undefined) placer(pointDeVue(i));
        else if (tombe) placer(DEPART);
      },
    };
  }

  // « aide » complète la consigne affichée en haut de l'étage.
  return { creer, aide: 'avancer dans le vide : la tour' };
})();
