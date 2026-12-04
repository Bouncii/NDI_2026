/**
 * Les énigmes en 3D : la page est éclatée dans la profondeur et ne se lit que sous un seul angle.
 * Le joueur règle lui-même l'orientation jusqu'à pouvoir lire : rien ne s'enclenche tout seul.
 * Salles 01 à 04 : une page, l'énigme du code. Salle 05 : une page par souvenir.
 * Seule la bonne réponse reconstitue la page.
 */
const SceneEnigme = (() => {
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
  const LARGEUR = 3.2;
  const HAUTEUR = 2;
  const COLONNES = 6;
  const LIGNES = 4;
  const DISTANCE = 7; // œil de la caméra : l'alignement est calculé pour ce point, il ne bouge pas
  const NET = 0.025; // écart (radians) sous lequel la page est parfaitement lisible
  const GLISSE = 0.005; // radians par pixel glissé : assez fin pour régler à la main
  const LIMITE_X = 0.8;
  const LIMITE_Y = 1.4;
  // Angles de lecture, [inclinaison, rotation] : un par salle, ou un par souvenir.
  const ANGLES = [[0.24, 0.88], [-0.32, -0.72], [0.4, -0.96], [-0.24, 1.04]];
  const GRILLE = [[-1.85, 1.2], [1.85, 1.2], [-1.85, -1.2], [1.85, -1.2]];
  const ROUGE = '#B91C1C';
  const VERT = '#15803D';

  const hasard = (min, max) => min + Math.random() * (max - min);
  const borner = (v, limite) => Math.max(-limite, Math.min(limite, v));

  function couper(ctx, texte, largeurMax) {
    const lignes = [];
    let ligne = '';
    texte.split(' ').forEach((mot) => {
      const essai = ligne ? `${ligne} ${mot}` : mot;
      if (ligne && ctx.measureText(essai).width > largeurMax) {
        lignes.push(ligne);
        ligne = mot;
      } else {
        ligne = essai;
      }
    });
    lignes.push(ligne);
    return lignes;
  }

  // Les textes peuvent venir de la base : le corps rétrécit jusqu'à tenir dans la place prévue.
  // Renvoie la hauteur où le paragraphe s'arrête.
  function tenir(ctx, texte, x, y, largeur, hauteur, corps, police) {
    let taille = corps;
    ctx.font = police(taille);
    while (taille > 22 && couper(ctx, texte, largeur).length * taille * 1.22 > hauteur) {
      taille -= 2;
      ctx.font = police(taille);
    }
    const lignes = couper(ctx, texte, largeur);
    lignes.forEach((ligne, i) => ctx.fillText(ligne, x, y + i * taille * 1.22, largeur));
    return y + lignes.length * taille * 1.22;
  }

  const titrage = (taille) => `${taille}px "Archivo Black", Impact, sans-serif`;
  const corpsTexte = (taille) => `600 ${taille}px Inter, system-ui, sans-serif`;

  // Fond blanc, bandeau noir et son titre : commun à toutes les pages.
  function page(ctx, bandeau) {
    const { width: L, height: H } = ctx.canvas;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, L, H);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, L, 96);
    ctx.fillStyle = '#FACC15';
    ctx.font = '700 42px "Space Mono", monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText(bandeau, 44, 52);
  }

  function cadre(ctx) {
    const { width: L, height: H } = ctx.canvas;
    ctx.lineWidth = 20;
    ctx.strokeStyle = '#000000';
    ctx.strokeRect(10, 10, L - 20, H - 20);
  }

  // Salle 05 : titre du souvenir, son énigme, et l'année qui manque.
  function souvenir(ctx, fiche, numero, retabli) {
    const { width: L, height: H } = ctx.canvas;
    page(ctx, `SOUVENIR ${numero}/4`);
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#000000';
    const apresTitre = tenir(ctx, fiche.title, 44, 124, L - 88, 130, 50, titrage);
    tenir(ctx, fiche.enigme, 44, apresTitre + 14, L - 88, 420 - apresTitre, 40, corpsTexte);
    ctx.font = '124px "Archivo Black", Impact, sans-serif';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = retabli ? VERT : ROUGE;
    ctx.fillText(retabli ? fiche.annee : '20??', 44, H - 44);
    cadre(ctx);
  }

  // Salles 01 à 04 : les quatre chiffres à trouver, un par ligne, tirés de « [ … ] + [ … ] ».
  function code(ctx, salle, resolue) {
    const { width: L } = ctx.canvas;
    page(ctx, `ÉNIGME · SALLE ${salle.number}`);
    ctx.fillStyle = '#000000';
    const parties = [...salle.riddlePrompt.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]);
    if (parties.length !== 4) {
      // Énigme rédigée autrement : on l'écrit telle quelle.
      ctx.textBaseline = 'top';
      tenir(ctx, salle.riddlePrompt, 44, 130, L - 88, ctx.canvas.height - 170, 48, corpsTexte);
      cadre(ctx);
      return;
    }
    ctx.textBaseline = 'middle';
    ctx.font = '600 34px Inter, system-ui, sans-serif';
    ctx.fillText('Composez le code, dans cet ordre :', 44, 136);
    parties.forEach((texte, i) => {
      const y = 176 + i * 96;
      ctx.fillStyle = resolue ? VERT : ROUGE;
      ctx.fillRect(44, y, 76, 76);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '52px "Archivo Black", Impact, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(resolue ? '✓' : '?', 82, y + 41);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#000000';
      // La ligne rétrécit jusqu'à tenir dans la page.
      let taille = 48;
      do {
        ctx.font = `700 ${taille}px Inter, system-ui, sans-serif`;
        taille -= 2;
      } while (taille > 26 && ctx.measureText(texte).width > L - 190);
      ctx.fillText(texte, 146, y + 40, L - 190);
    });
    cadre(ctx);
  }

  // Les pages d'une salle : leur dessin et l'angle sous lequel chacune se lit.
  function pagesDe(salle) {
    if (salle.mecanique === 'souvenirs') {
      return salle.inventions.map((fiche, i) => ({
        angleLecture: ANGLES[i],
        dessiner: (ctx, retabli) => souvenir(ctx, fiche, i + 1, retabli),
      }));
    }
    return [{
      angleLecture: ANGLES[(Number(salle.number) - 1) % ANGLES.length],
      dessiner: (ctx, resolue) => code(ctx, salle, resolue),
    }];
  }

  async function creer(conteneur, salle, { calme, angles, onNettete, onRegle }) {
    const THREE = await import(THREE_URL);
    await Promise.all([
      document.fonts.load('50px "Archivo Black"'),
      document.fonts.load('600 40px Inter'),
      document.fonts.load('700 42px "Space Mono"'),
    ]).catch(() => {});

    const rendu = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    rendu.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendu.domElement.className = 'absolute inset-0 w-full h-full cursor-grab';
    rendu.domElement.setAttribute('aria-hidden', 'true');

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
    camera.position.set(0, 0, DISTANCE);
    const oeil = camera.position.clone();
    const identite = new THREE.Quaternion();
    const dos = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.BackSide });

    const blocs = pagesDe(salle).map(({ angleLecture, dessiner }, index) => {
      const canevas = document.createElement('canvas');
      canevas.width = 960;
      canevas.height = 600;
      dessiner(canevas.getContext('2d'), false);
      const texture = new THREE.CanvasTexture(canevas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = rendu.capabilities.getMaxAnisotropy();
      const face = new THREE.MeshBasicMaterial({ map: texture });
      const trait = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true });

      const groupe = new THREE.Group();
      scene.add(groupe);

      const [rx, ry] = angleLecture;
      const solution = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0));
      const inverse = solution.clone().invert();

      const morceaux = [];
      for (let c = 0; c < COLONNES; c += 1) {
        for (let l = 0; l < LIGNES; l += 1) {
          const forme = new THREE.PlaneGeometry(LARGEUR / COLONNES, HAUTEUR / LIGNES);
          const uv = forme.attributes.uv;
          for (let k = 0; k < uv.count; k += 1) {
            uv.setXY(k, (c + uv.getX(k)) / COLONNES, (l + uv.getY(k)) / LIGNES);
          }
          const maille = new THREE.Mesh(forme, face);
          maille.add(new THREE.Mesh(forme, dos));
          maille.add(new THREE.LineSegments(new THREE.EdgesGeometry(forme), trait));
          groupe.add(maille);

          const plat = new THREE.Vector3(
            ((c + 0.5) * LARGEUR) / COLONNES - LARGEUR / 2,
            ((l + 0.5) * HAUTEUR) / LIGNES - HAUTEUR / 2,
            0,
          );
          // Anamorphose : le morceau recule ou avance le long du regard et change de taille
          // d'autant. Vu sous l'angle « solution », il retombe exactement à sa place.
          const profondeur = hasard(-1.7, 1.7);
          const echelle = (DISTANCE - profondeur) / DISTANCE;
          const position = plat.clone().sub(oeil).multiplyScalar(echelle).add(oeil)
            .applyQuaternion(inverse);
          morceaux.push({ maille, plat, position, echelle, phase: hasard(0, Math.PI * 2) });
        }
      }
      return {
        dessiner, canevas, texture, trait, groupe, morceaux, solution, inverse,
        angle: [...(angles[index] ?? [0, 0])], retabli: false, assemblage: 0,
        depart: new THREE.Quaternion(), // orientation au moment où la page est reconstituée
      };
    });

    blocs.forEach((bloc) => bloc.groupe.rotation.set(bloc.angle[0], bloc.angle[1], 0));
    conteneur.replaceChildren(rendu.domElement);

    let courant = 0; // -1 : vue d'ensemble des quatre souvenirs
    let temps = 0;
    let avant = performance.now();

    const ecart = (bloc) => bloc.groupe.quaternion.angleTo(bloc.solution);

    function orienter(bloc) {
      bloc.groupe.rotation.set(bloc.angle[0], bloc.angle[1], 0);
    }

    // Jauge de netteté : elle monte vite sur la fin, pour sentir le réglage fin.
    function signaler() {
      const bloc = blocs[courant];
      if (!bloc) return;
      const reste = bloc.retabli ? 0 : Math.max(0, ecart(bloc) - NET);
      onNettete(reste === 0 ? 100 : Math.min(99, Math.floor(100 * Math.max(0, 1 - Math.sqrt(reste / 1.2)))));
    }

    function tourner(dx, dy) {
      const bloc = blocs[courant];
      if (!bloc || bloc.retabli) return;
      bloc.angle = [borner(bloc.angle[0] + dx, LIMITE_X), borner(bloc.angle[1] + dy, LIMITE_Y)];
      orienter(bloc);
      signaler();
      onRegle(courant, bloc.angle);
    }

    function animer() {
      const maintenant = performance.now();
      const pas = Math.min((maintenant - avant) / 1000, 0.1);
      avant = maintenant;
      temps += pas;
      const suivi = calme ? 1 : 1 - Math.exp(-pas * 4);

      blocs.forEach((bloc, i) => {
        bloc.groupe.visible = courant === -1 || i === courant;
        if (!bloc.groupe.visible) return;
        bloc.assemblage += ((bloc.retabli ? 1 : 0) - bloc.assemblage) * suivi;
        const t = bloc.assemblage;
        const desordre = bloc.retabli ? 0 : Math.min(1, ecart(bloc));
        bloc.trait.opacity = Math.min(1, desordre * 4);

        if (bloc.retabli) bloc.groupe.quaternion.slerpQuaternions(bloc.depart, identite, t);
        else orienter(bloc);

        const place = courant === -1 ? GRILLE[i] : [0, 0];
        bloc.groupe.position.set(place[0], place[1], 0);

        bloc.morceaux.forEach((m) => {
          m.maille.position.lerpVectors(m.position, m.plat, t);
          if (!calme) m.maille.position.y += Math.sin(temps * 1.2 + m.phase) * 0.035 * desordre;
          m.maille.quaternion.slerpQuaternions(bloc.inverse, identite, t);
          m.maille.scale.setScalar(m.echelle + (1 - m.echelle) * t);
        });
      });
      rendu.render(scene, camera);
    }

    // La caméra ne bouge pas : on ajuste seulement l'ouverture pour que tout tienne à l'écran.
    function cadrer() {
      const { clientWidth: l, clientHeight: h } = conteneur;
      if (!l || !h) return;
      rendu.setSize(l, h, false);
      camera.aspect = l / h;
      const [demiL, demiH] = courant === -1 ? [3.7, 2.5] : [2.2, 1.5];
      const pente = Math.max(demiH, demiL / camera.aspect) / DISTANCE;
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(pente));
      camera.updateProjectionMatrix();
    }
    new ResizeObserver(cadrer).observe(conteneur);
    cadrer();

    let appui = null;
    rendu.domElement.addEventListener('pointerdown', (e) => {
      appui = { x: e.clientX, y: e.clientY };
      rendu.domElement.setPointerCapture(e.pointerId);
    });
    rendu.domElement.addEventListener('pointermove', (e) => {
      if (!appui) return;
      tourner((e.clientY - appui.y) * GLISSE, (e.clientX - appui.x) * GLISSE);
      appui = { x: e.clientX, y: e.clientY };
    });
    const lacher = () => { appui = null; };
    rendu.domElement.addEventListener('pointerup', lacher);
    rendu.domElement.addEventListener('pointercancel', lacher);

    rendu.setAnimationLoop(animer);

    return {
      // retablis : un booléen par page ; numero : la page affichée, ou -1 pour toutes.
      maj(retablis, numero) {
        blocs.forEach((bloc, i) => {
          if (bloc.retabli === retablis[i]) return;
          bloc.retabli = retablis[i];
          if (bloc.retabli) {
            bloc.depart.copy(bloc.groupe.quaternion);
          } else {
            bloc.angle = [0, 0];
            bloc.assemblage = 0;
            orienter(bloc);
          }
          bloc.dessiner(bloc.canevas.getContext('2d'), bloc.retabli);
          bloc.texture.needsUpdate = true;
        });
        if (numero !== courant) {
          courant = numero;
          cadrer();
        }
        signaler();
      },
      tourner,
    };
  }

  return { creer };
})();
