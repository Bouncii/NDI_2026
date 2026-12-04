/**
 * Ce que partagent la tour (3e personne) et l'intérieur d'un étage (1re personne) :
 * chargement de Three.js, couleurs, textes peints et pièces exposées en formes simples.
 */
const Commun = (() => {
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

  const NUIT = '#0B0F17';
  const PAPIER = '#F4F1EA';
  const ENCRE = '#000000';
  const ROUGE = '#B91C1C';
  const AMBRE = '#FACC15';
  const VERT = '#15803D';
  const CADENAS = '#F43F5E';
  // Une couleur par époque, comme les étages des maquettes ; la salle 05 en rouge.
  const TEINTES = ['#F59E0B', '#38BDF8', '#10B981', '#FDE047', '#F87171'];
  // Une forme par invention, dans l'ordre des fiches de salles.js.
  const FORMES = [
    ['telephone', 'helice', 'cubesat', 'reseau'],
    ['croix', 'puce', 'jauge', 'cubes'],
    ['pile', 'maillage', 'briques', 'ville'],
    ['anneau', 'qubits', 'arbre', 'temple'],
    ['telephone', 'puce', 'pile', 'qubits'], // salle 05 : les mêmes, en train de s'effacer
  ];
  const ETATS = {
    resolue: { texte: 'RÉSOLUE', fond: VERT, encre: '#FFFFFF' },
    encours: { texte: 'EN COURS', fond: AMBRE, encre: ENCRE },
    ouverte: { texte: 'À OUVRIR', fond: ENCRE, encre: AMBRE },
    verrouillee: { texte: 'FERMÉ', fond: ROUGE, encre: '#FFFFFF' },
  };

  const borner = (v, min, max) => Math.max(min, Math.min(max, v));
  const police = (taille) => `${taille}px "Archivo Black", Impact, sans-serif`;
  const mono = (taille) => `700 ${taille}px "Space Mono", monospace`;
  const texte = (taille) => `600 ${taille}px Inter, system-ui, sans-serif`;

  // Coupe un texte en lignes qui tiennent dans la largeur donnée.
  function couper(ctx, phrase, largeurMax) {
    const lignes = [];
    let ligne = '';
    phrase.split(' ').forEach((mot) => {
      const essai = ligne ? `${ligne} ${mot}` : mot;
      if (ligne && ctx.measureText(essai).width > largeurMax) {
        lignes.push(ligne);
        ligne = mot;
      } else {
        ligne = essai;
      }
      // Un mot plus large que la place (texte venu de la base) est coupé net.
      while (ligne.length > 1 && ctx.measureText(ligne).width > largeurMax) {
        let n = ligne.length - 1;
        while (n > 1 && ctx.measureText(ligne.slice(0, n)).width > largeurMax) n -= 1;
        lignes.push(ligne.slice(0, n));
        ligne = ligne.slice(n);
      }
    });
    lignes.push(ligne);
    return lignes;
  }

  function ecrire(ctx, phrase, x, y, largeurMax, interligne) {
    const lignes = couper(ctx, phrase, largeurMax);
    lignes.forEach((ligne, k) => ctx.fillText(ligne, x, y + k * interligne));
    return y + lignes.length * interligne;
  }

  function toile(largeur, hauteur, dessiner) {
    const canevas = document.createElement('canvas');
    canevas.width = largeur;
    canevas.height = hauteur;
    const ctx = canevas.getContext('2d');
    ctx.textAlign = 'center';
    dessiner(ctx, largeur, hauteur);
    return canevas;
  }

  // Tampon d'état, légèrement de travers.
  function tampon(ctx, etat, x, y, taille) {
    const style = ETATS[etat];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.07);
    ctx.textAlign = 'center';
    ctx.font = mono(taille);
    const large = ctx.measureText(style.texte).width + taille * 0.8;
    ctx.fillStyle = style.fond;
    ctx.fillRect(-large / 2, -taille * 1.05, large, taille * 1.5);
    ctx.fillStyle = style.encre;
    ctx.fillText(style.texte, 0, 0);
    ctx.restore();
  }

  // Le cartel d'une exposition. Jamais de date : la salle 05 les demande.
  function cartelPiece(ctx, piece, k, total, couleur) {
    const { width: L, height: H } = ctx.canvas;
    const efface = piece.souvenir && !piece.sauve;
    ctx.fillStyle = PAPIER;
    ctx.fillRect(0, 0, L, H);
    ctx.fillStyle = couleur;
    ctx.fillRect(0, 0, 300, H);
    ctx.strokeStyle = ENCRE;
    ctx.lineWidth = 22;
    ctx.strokeRect(11, 11, L - 22, H - 22);

    ctx.textAlign = 'center';
    ctx.fillStyle = ENCRE;
    ctx.font = mono(40);
    ctx.fillText(piece.souvenir ? 'SOUVENIR' : 'PIÈCE', 156, 150);
    ctx.font = police(150);
    ctx.fillText(`${k + 1}`, 156, 330);
    ctx.font = mono(36);
    ctx.fillText(`SUR ${total}`, 156, 410);

    ctx.textAlign = 'left';
    ctx.font = mono(30);
    let y = ecrire(ctx, piece.categorie, 350, 100, L - 400, 38) + 40;
    // Le titre rétrécit jusqu'à tenir en trois lignes.
    let corps = 72;
    ctx.font = police(corps);
    while (couper(ctx, piece.titre.toUpperCase(), L - 400).length > 3 && corps > 38) {
      corps -= 4;
      ctx.font = police(corps);
    }
    // Au-delà de quatre lignes, il est abrégé : le titre complet reste dans le panneau du bas.
    let lignes = couper(ctx, piece.titre.toUpperCase(), L - 400);
    if (lignes.length > 4) lignes = [...lignes.slice(0, 3), `${lignes[3].slice(0, -2)}…`];
    y += corps * 0.4;
    lignes.forEach((ligne) => {
      ctx.fillText(ligne, 350, y);
      y += corps * 1.18;
    });
    if (piece.souvenir) {
      ctx.fillStyle = efface ? '#B91C1C' : VERT;
      ctx.font = mono(34);
      ctx.fillText(efface ? 'DATE EFFACÉE' : 'SOUVENIR SAUVÉ ✓', 350, Math.min(y + 20, H - 120));
      ctx.fillStyle = ENCRE;
    }
    ctx.font = mono(34);
    ctx.fillText('CLIQUEZ : SA FICHE →', 350, H - 52);
  }

  // Le panneau qui porte l'énigme de l'étage.
  function cartelEnigme(ctx, donnees, couleur) {
    const { width: L, height: H } = ctx.canvas;
    ctx.fillStyle = ENCRE;
    ctx.fillRect(0, 0, L, H);
    ctx.strokeStyle = couleur;
    ctx.lineWidth = 22;
    ctx.strokeRect(11, 11, L - 22, H - 22);
    ctx.textAlign = 'center';
    ctx.fillStyle = couleur;
    ctx.font = police(86);
    ctx.fillText(`ÉNIGME ${donnees.numero}`, L / 2, 132);
    ctx.fillStyle = '#FFFFFF';
    // Le titre peut venir de la base : il rétrécit jusqu'à tenir en deux lignes.
    let corps = 46;
    ctx.font = police(corps);
    while (couper(ctx, donnees.titre.toUpperCase(), L - 120).length > 2 && corps > 26) {
      corps -= 2;
      ctx.font = police(corps);
    }
    ecrire(ctx, donnees.titre.toUpperCase(), L / 2, 218, L - 120, corps * 1.22);
    tampon(ctx, donnees.etat, L / 2, 388, 48);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = mono(30);
    ctx.fillText(donnees.mesure, L / 2, 458);
    ctx.fillStyle = couleur;
    ctx.fillRect(L / 2 - 330, 490, 660, 74);
    ctx.fillStyle = ENCRE;
    ctx.font = mono(40);
    ctx.fillText('CLIQUEZ POUR REVOIR →', L / 2, 541);
  }

  let chargement = null;
  function charger() {
    chargement ??= Promise.all([
      import(THREE_URL),
      // Les polices doivent être là avant de peindre les cartels.
      Promise.all([police(50), mono(36), texte(36)].map((f) => document.fonts.load(f))).catch(() => {}),
    ]).then(([THREE]) => THREE);
    return chargement;
  }

  /** Un moteur de rendu et les petites briques qui vont avec. */
  function atelier(THREE) {
    const rendu = new THREE.WebGLRenderer({ antialias: true });
    rendu.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendu.domElement.className = 'absolute inset-0 w-full h-full cursor-grab';
    rendu.domElement.setAttribute('aria-hidden', 'true');
    const finesse = rendu.capabilities.getMaxAnisotropy();

    const noir = new THREE.LineBasicMaterial({ color: 0x000000 });
    const aplat = (couleur, options) => new THREE.MeshBasicMaterial({ color: couleur, ...options });
    const texture = (canevas) => {
      const t = new THREE.CanvasTexture(canevas);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = finesse;
      return t;
    };
    const imprime = (canevas, options) => new THREE.MeshBasicMaterial({ map: texture(canevas), ...options });
    function contour(maille, matiere = noir) {
      maille.add(new THREE.LineSegments(new THREE.EdgesGeometry(maille.geometry, 30), matiere));
      return maille;
    }
    function poser(parent, geometrie, matiere, x = 0, y = 0, z = 0) {
      const maille = new THREE.Mesh(geometrie, matiere);
      maille.position.set(x, y, z);
      parent.add(maille);
      return maille;
    }
    const plan = (l, h) => new THREE.PlaneGeometry(l, h);
    const boite = (l, h, p) => new THREE.BoxGeometry(l, h, p);
    const cylindre = (haut, bas, h, n) => new THREE.CylinderGeometry(haut, bas, h, n);
    const boule = (r) => new THREE.SphereGeometry(r, 12, 10);

    // Les pièces exposées : m = { teinte, sombre, clair }.
    function fabriquer(forme, g, m) {
      const bloc = (l, h, p, matiere, x = 0, y = 0, z = 0) => contour(poser(g, boite(l, h, p), matiere, x, y, z));
      const tube = (haut, bas, h, n, matiere, x = 0, y = 0, z = 0) => contour(poser(g, cylindre(haut, bas, h, n), matiere, x, y, z));
      const reseau = (noeuds, paires) => {
        noeuds.forEach((p) => poser(g, boule(0.045), m.teinte, ...p));
        const points = paires.flatMap(([a, b]) => [noeuds[a], noeuds[b]]).map((p) => new THREE.Vector3(...p));
        const geometrie = new THREE.BufferGeometry().setFromPoints(points);
        g.add(new THREE.LineSegments(geometrie, new THREE.LineBasicMaterial({ color: 0x94a3b8 })));
      };

      switch (forme) {
        case 'telephone':
          bloc(0.28, 0.5, 0.05, m.sombre);
          poser(g, plan(0.22, 0.4), m.teinte, 0, 0.01, 0.027);
          break;
        case 'helice':
          for (let k = 0; k < 11; k += 1) {
            const a = k * 0.6;
            const y = -0.27 + k * 0.054;
            poser(g, boule(0.034), m.teinte, Math.cos(a) * 0.15, y, Math.sin(a) * 0.15);
            poser(g, boule(0.034), m.clair, -Math.cos(a) * 0.15, y, -Math.sin(a) * 0.15);
            poser(g, boite(0.3, 0.01, 0.01), m.sombre, 0, y, 0).rotation.y = -a;
          }
          break;
        case 'cubesat':
          bloc(0.2, 0.2, 0.2, m.clair);
          bloc(0.24, 0.17, 0.015, m.teinte, -0.25);
          bloc(0.24, 0.17, 0.015, m.teinte, 0.25);
          break;
        case 'reseau':
          reseau(
            [[-0.22, 0.16, 0], [-0.22, -0.16, 0], [0, 0.22, 0], [0, 0, 0], [0, -0.22, 0], [0.22, 0, 0]],
            [[0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 5], [3, 5], [4, 5]],
          );
          break;
        case 'croix':
          bloc(0.4, 0.13, 0.11, m.teinte);
          bloc(0.13, 0.4, 0.11, m.teinte, 0, 0, 0.001);
          break;
        case 'puce':
          bloc(0.38, 0.09, 0.38, m.sombre);
          bloc(0.2, 0.06, 0.2, m.teinte, 0, 0.08);
          [-0.12, 0, 0.12].forEach((d) => {
            [[0.23, d], [-0.23, d], [d, 0.23], [d, -0.23]].forEach(([x, z]) => bloc(0.06, 0.03, 0.04, m.clair, x, 0, z));
          });
          g.rotation.x = 0.4;
          break;
        case 'jauge':
          contour(poser(g, new THREE.TorusGeometry(0.23, 0.055, 8, 20, Math.PI), m.teinte, 0, -0.08, 0));
          bloc(0.022, 0.22, 0.022, m.clair, -0.06, 0.01).rotation.z = 0.55;
          break;
        case 'cubes':
          [[-0.13, -0.1, 0], [0.12, -0.1, 0.05], [0, -0.1, -0.15], [-0.01, 0.11, -0.02]].forEach((p, k) => {
            bloc(0.18, 0.18, 0.18, k % 2 ? m.clair : m.teinte, ...p);
          });
          break;
        case 'pile':
          tube(0.16, 0.16, 0.44, 18, m.teinte);
          tube(0.06, 0.06, 0.08, 10, m.clair, 0, 0.26);
          tube(0.165, 0.165, 0.1, 18, m.sombre, 0, -0.04);
          break;
        case 'maillage':
          reseau(
            [[0.24, 0, 0], [0.12, 0.21, 0], [-0.12, 0.21, 0], [-0.24, 0, 0], [-0.12, -0.21, 0], [0.12, -0.21, 0]],
            [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 2], [2, 4], [4, 0]],
          );
          break;
        case 'briques':
          [0, 1, 2, 3].forEach((rang) => {
            const decale = rang % 2 ? 0.09 : 0;
            [-0.1, 0.1].forEach((x, k) => bloc(0.18, 0.09, 0.14, (rang + k) % 2 ? m.clair : m.teinte, x + decale - 0.045, -0.16 + rang * 0.1));
          });
          break;
        case 'ville':
          bloc(0.52, 0.04, 0.34, m.sombre, 0, -0.2);
          [[-0.18, 0.2], [-0.07, 0.34], [0.05, 0.16], [0.17, 0.26]].forEach(([x, h], k) => {
            bloc(0.09, h, 0.09, m.teinte, x, -0.18 + h / 2, k % 2 ? 0.05 : -0.05);
          });
          break;
        case 'anneau':
          contour(poser(g, new THREE.TorusGeometry(0.21, 0.04, 10, 32), m.teinte));
          poser(g, boule(0.06), m.clair, 0.21, 0, 0);
          break;
        case 'qubits':
          [0.25, 0.19, 0.13, 0.07].forEach((r, k) => tube(r, r, 0.035, 18, m.teinte, 0, 0.21 - k * 0.14));
          bloc(0.02, 0.5, 0.02, m.clair);
          break;
        case 'arbre':
          tube(0.035, 0.045, 0.2, 8, m.clair, 0, -0.17);
          tube(0.001, 0.2, 0.28, 8, m.teinte, 0, 0.04);
          tube(0.001, 0.15, 0.22, 8, m.teinte, 0, 0.18);
          break;
        default: // temple
          bloc(0.46, 0.05, 0.3, m.clair, 0, -0.17);
          [-0.16, -0.055, 0.055, 0.16].forEach((x) => tube(0.028, 0.028, 0.24, 8, m.sombre, x, -0.02, 0.09));
          bloc(0.46, 0.045, 0.3, m.clair, 0, 0.12);
          contour(poser(g, new THREE.ConeGeometry(0.3, 0.16, 4), m.teinte, 0, 0.23, 0)).rotation.y = Math.PI / 4;
      }
    }

    // Le cadenas rose des maquettes : l'étage est fermé.
    function cadenas(parent) {
      const groupe = new THREE.Group();
      parent.add(groupe);
      const rose = aplat(CADENAS);
      contour(poser(groupe, boite(0.46, 0.38, 0.18), rose));
      contour(poser(groupe, new THREE.TorusGeometry(0.145, 0.045, 8, 20, Math.PI), rose, 0, 0.19, 0));
      poser(groupe, boite(0.055, 0.13, 0.02), aplat(ENCRE), 0, -0.015, 0.095);
      return groupe;
    }

    // Libère la carte graphique : une seule vue 3D vit à la fois.
    function eteindre() {
      rendu.setAnimationLoop(null);
      rendu.dispose();
      rendu.forceContextLoss();
      rendu.domElement.remove();
    }

    return { rendu, aplat, texture, imprime, contour, poser, plan, boite, cylindre, boule, fabriquer, cadenas, eteindre };
  }

  return {
    NUIT, PAPIER, ENCRE, ROUGE, AMBRE, VERT, CADENAS, TEINTES, FORMES, ETATS,
    borner, police, mono, texte, couper, ecrire, toile, tampon, cartelPiece, cartelEnigme, charger, atelier,
  };
})();
