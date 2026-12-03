/**
 * 1. DONNÉES DES 4 ÉTAGES DU CHRONO-MUSÉE (2006–2046)
 * Codes de déverrouillage : 2007, 2012, 2026, 2038
 */
const MUSEUM_FLOORS = [
  {
    id: 'floor-1',
    index: 0,
    number: '01',
    era: '2006–2016',
    title: 'Étage 1 : L’Éveil Tactile & Orbital',
    subtitle: 'Naissance de l’informatique mobile omniprésente et des micro-satellites.',
    themeColorHex: 0xf59e0b, // Ambre / Or chaud
    accentCss: 'text-amber-300 border-amber-400/40 bg-amber-400/20',
    unlockCode: '2007',
    riddle: 'Indice Étage 01→02 : Saisissez l’année charnière de l’avènement du smartphone tactile multi-touch (4 chiffres).',
    inventions: [
      {
        year: '2007',
        tag: 'MOBILITÉ',
        title: 'Smartphone Multi-Touch',
        desc: 'L’écran capacitif remplace le clavier physique et connecte des milliards d’humains en continu.',
        clue: 'Année clé à retenir pour le verrou : 2007',
      },
      {
        year: '2010',
        tag: 'ORBITAL',
        title: 'Constellations CubeSats',
        desc: 'Des nanosatellites modulaires démocratisent l’observation de la Terre et le suivi climatique.',
        clue: 'Visible sur le socle holographique droit de l’Étage 1',
      },
    ],
  },
  {
    id: 'floor-2',
    index: 1,
    number: '02',
    era: '2016–2026',
    title: 'Étage 2 : Génétique & IA Générative',
    subtitle: 'Édition précise du vivant et essor des modèles multimodaux.',
    themeColorHex: 0x38bdf8, // Cyan lumineux
    accentCss: 'text-cyan-300 border-cyan-400/40 bg-cyan-400/20',
    unlockCode: '2012',
    riddle: 'Indice Étage 02→03 : Entrez l’année de publication des ciseaux moléculaires CRISPR-Cas9.',
    inventions: [
      {
        year: '2012',
        tag: 'BIOTECH',
        title: 'Révolution CRISPR-Cas9',
        desc: 'Une programmation précise de l’ADN ouvre l’ère des thérapies géniques ciblées.',
        clue: 'Année de découverte inscrite dans l’archive : 2012',
      },
      {
        year: '2023',
        tag: 'INTELLIGENCE ARTIFICIELLE',
        title: 'Assistants Multimodaux',
        desc: 'La synthèse de code, de langage et d’images transforme la recherche et l’ingénierie.',
        clue: 'Modèle neuronal exposé dans la vitrine centrale',
      },
    ],
  },
  {
    id: 'floor-3',
    index: 2,
    number: '03',
    era: '2026–2036',
    title: 'Étage 3 : Énergie Propre & Sobriété',
    subtitle: 'Stockage sodium-ion, micro-réseaux locaux et éco-conception.',
    themeColorHex: 0x10b981, // Émeraude
    accentCss: 'text-emerald-300 border-emerald-400/40 bg-emerald-400/20',
    unlockCode: '2026',
    riddle: 'Indice Étage 03→04 : Saisissez l’année charnière d’ouverture de cette aile (2026).',
    inventions: [
      {
        year: '2026',
        tag: 'ÉCO-CONCEPTION',
        title: 'Standards de Sobriété Numérique',
        desc: 'L’impact énergétique devient un critère natif de chaque architecture logicielle.',
        clue: 'Année pivot de l’aile Énergie & Sobriété : 2026',
      },
      {
        year: '2031',
        tag: 'STOCKAGE',
        title: 'Batteries Sodium-Ion Distribuées',
        desc: 'Des accumulateurs sans métaux critiques stabilisent les énergies renouvelables locales.',
        clue: 'Réacteur de stockage exposé au centre de l’étage',
      },
    ],
  },
  {
    id: 'floor-4',
    index: 3,
    number: '04',
    era: '2036–2046',
    title: 'Étage 4 : Quantique & Symbiose 2046',
    subtitle: 'Calcul quantique tolérant aux fautes et villes régénératives.',
    themeColorHex: 0xfef08a, // Or / Blanc radieux
    accentCss: 'text-yellow-200 border-yellow-300/50 bg-yellow-300/20',
    unlockCode: '2038',
    riddle: 'Indice Final 2046 : Entrez l’année de mise en service du premier calculateur quantique corrigé (2038).',
    inventions: [
      {
        year: '2038',
        tag: 'QUANTIQUE',
        title: 'Calculateur Quantique Corrigé',
        desc: 'La simulation moléculaire accélère la découverte de catalyseurs décarbonés.',
        clue: 'Année de mise en service de la matrice : 2038',
      },
      {
        year: '2046',
        tag: 'ARCHIVE CENTENAIRE',
        title: 'Inauguration du Chrono-Musée',
        desc: 'Quarante ans de réussites humaines et scientifiques célébrées au sommet du bâtiment.',
        clue: 'Sommet du diorama illuminé !',
      },
    ],
  },
];
const SAS_CHALLENGES = [
  {
    id: 'sas-iso-1',
    prompt: 'Séquence de validation IA : 3 → 9 → 27 → 81 → ? (Quelle est la valeur suivante ?)',
    options: [
      { label: '162', value: '162' },
      { label: '243', value: '243' },
      { label: '214', value: '214' },
      { label: 'J’ai oublié ma calculatrice', value: 'HUMAN' },
    ],
    answer: '243',
  },
  {
    id: 'sas-iso-2',
    prompt: 'Détectez l’hallucination historique parmi ces archives :',
    options: [
      { label: '2007 : Généralisation du smartphone multi-touch', value: 'OK1' },
      { label: '2012 : Découverte des ciseaux génétiques CRISPR-Cas9', value: 'OK2' },
      { label: '2009 : Inauguration d’un métro sous-marin Paris–Tokyo', value: 'HALLUCINATION' },
      { label: '2026 : Essor de l’éco-conception logicielle', value: 'OK3' },
    ],
    answer: 'HALLUCINATION',
  },
];
/**
 * 2. CLIENT API NODE/EXPRESS AVEC REPLI LOCAL IMMÉDIAT
 */
const BackendBridge = {
  async verifyCaptcha(challengeId, answer) {
    try {
      const response = await fetch('/api/captcha', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId, answer }),
      });
      if (response.ok) return await response.json();
    } catch (_e) {
      // Repli local si aucun serveur Node/Express n'est lancé
    }
    const challenge = SAS_CHALLENGES.find((c) => c.id === challengeId);
    const valid = Boolean(challenge) && answer === challenge.answer;
    return {
      valid,
      message: valid
        ? 'Signature IA confirmée. Déverrouillage de la vue architecturale...'
        : 'Échec du contrôle : réponse non conforme à la logique attendue.',
    };
  },
  async unlockRoom(roomId, code) {
    try {
      const response = await fetch(`/api/unlock-room/${encodeURIComponent(roomId)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      if (response.ok) return await response.json();
    } catch (_e) {
      // Repli local immédiat
    }
    const floor = MUSEUM_FLOORS.find((f) => f.id === roomId);
    const unlocked = Boolean(floor) && code === floor.unlockCode;
    return {
      unlocked,
      message: unlocked
        ? `Code ${code} accepté ! Étage déverrouillé.`
        : `Code ${code} incorrect. Consultez les fiches d'archives à gauche.`,
    };
  },
};
/**
 * 3. MOTEUR 3D THREE.JS (DIORAMA ISOMÉTRIQUE EN COUPE 4 ÉTAGES)
 */
class IsometricDioramaScene {
  constructor(containerEl, onFloorSelect) {
    this.container = containerEl;
    this.onFloorSelect = onFloorSelect;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b0f17);
    this.scene.fog = new THREE.FogExp2(0x0b0f17, 0.018);
    // Caméra orthographique isométrique
    this.frustumSize = 15;
    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.OrthographicCamera(
      (-this.frustumSize * aspect) / 2,
      (this.frustumSize * aspect) / 2,
      this.frustumSize / 2,
      -this.frustumSize / 2,
      0.1,
      100
    );
    // Position isométrique classique
    this.spherical = { radius: 26, theta: Math.PI / 4, phi: Math.PI / 3.1 };
    this.targetSpherical = { ...this.spherical };
    this.lookTarget = new THREE.Vector3(0, 2.6, 0);
    this.targetLook = new THREE.Vector3(0, 2.6, 0);
    this.zoomLevel = 1.0;
    this.targetZoom = 1.0;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);
    this.buildingGroup = new THREE.Group();
    this.scene.add(this.buildingGroup);
    this.floorObjects = []; // Références aux matériaux, lumières et cadenas 3D par étage
    this.interactiveMeshes = [];
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.isDragging = false;
    this.dragDistance = 0;
    this.prevPointer = { x: 0, y: 0 };
    this.clock = new THREE.Clock();
    this.setupLights();
    this.buildEnvironmentBase();
    this.buildFourFloors();
    this.bindEvents();
  }
  setupLights() {
    const ambient = new THREE.AmbientLight(0x334155, 0.85);
    this.scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0xe2e8f0, 0.95);
    dirLight.position.set(12, 22, 14);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    this.scene.add(dirLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.45);
    rimLight.position.set(-14, 10, -12);
    this.scene.add(rimLight);
  }
  buildEnvironmentBase() {
    // Grille subtile flottante sous le diorama
    const grid = new THREE.GridHelper(24, 24, 0x1e293b, 0x131b2b);
    grid.position.y = -0.35;
    this.scene.add(grid);
    // Socle flottant du musée
    const plinthGeo = new THREE.BoxGeometry(7.6, 0.5, 7.6);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.4,
      metalness: 0.6,
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -0.25;
    plinth.receiveShadow = true;
    this.buildingGroup.add(plinth);
  }
  buildFourFloors() {
    const floorHeight = 2.05;
    const floorWidth = 6.8;
    const floorDepth = 6.8;
    MUSEUM_FLOORS.forEach((floorData, idx) => {
      const yBase = idx * floorHeight;
      const group = new THREE.Group();
      group.position.y = yBase;
      const initiallyUnlocked = idx === 0; // Étage 1 illuminé dès le départ
      // Dalle de sol de l'étage
      const slabGeo = new THREE.BoxGeometry(floorWidth, 0.22, floorDepth);
      const slabMat = new THREE.MeshStandardMaterial({
        color: initiallyUnlocked ? 0x1e293b : 0x0f172a,
        roughness: 0.45,
        metalness: 0.5,
      });
      const slab = new THREE.Mesh(slabGeo, slabMat);
      slab.position.y = 0.11;
      slab.castShadow = true;
      slab.receiveShadow = true;
      slab.userData = { floorIndex: idx };
      group.add(slab);
      this.interactiveMeshes.push(slab);
      // Murs arrière en coupe isométrique (ouverts sur l'avant droit & avant gauche)
      const wallMat = new THREE.MeshStandardMaterial({
        color: initiallyUnlocked ? 0x1e293b : 0x0d1320,
        roughness: 0.6,
        metalness: 0.3,
      });
      const backWallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.2, floorHeight - 0.22, floorDepth), wallMat);
      backWallLeft.position.set(-floorWidth / 2 + 0.1, floorHeight / 2, 0);
      backWallLeft.userData = { floorIndex: idx };
      group.add(backWallLeft);
      this.interactiveMeshes.push(backWallLeft);
      const backWallRight = new THREE.Mesh(new THREE.BoxGeometry(floorWidth, floorHeight - 0.22, 0.2), wallMat);
      backWallRight.position.set(0, floorHeight / 2, -floorDepth / 2 + 0.1);
      backWallRight.userData = { floorIndex: idx };
      group.add(backWallRight);
      this.interactiveMeshes.push(backWallRight);
      // Liseré néon périphérique de l'étage
      const edgesGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(floorWidth + 0.04, 0.24, floorDepth + 0.04));
      const edgesMat = new THREE.LineBasicMaterial({
        color: initiallyUnlocked ? floorData.themeColorHex : 0x1e293b,
      });
      const neonRim = new THREE.LineSegments(edgesGeo, edgesMat);
      neonRim.position.y = 0.11;
      group.add(neonRim);
      // Lumière intérieure de l'étage
      const pointLight = new THREE.PointLight(floorData.themeColorHex, initiallyUnlocked ? 1.8 : 0.08, 9);
      pointLight.position.set(0.4, 1.35, 0.4);
      group.add(pointLight);
      // Socles d'exposition & artefacts 3D à l'intérieur de l'étage
      const exhibits = this.createFloorExhibits(idx, floorData.themeColorHex, initiallyUnlocked);
      group.add(exhibits.group);
      // Cadenas 3D flottant lumineux pour les étages verrouillés (étages 2, 3 et 4)
      const padlock = this.createPadlock3D(floorData.themeColorHex);
      padlock.position.set(0.5, 1.15, 0.5);
      padlock.visible = !initiallyUnlocked;
      group.add(padlock);
      this.buildingGroup.add(group);
      this.floorObjects.push({
        index: idx,
        group,
        slabMat,
        wallMat,
        edgesMat,
        pointLight,
        exhibitMaterials: exhibits.materials,
        exhibitMeshes: exhibits.animatedMeshes,
        padlock,
        unlocked: initiallyUnlocked,
        unlockAnimProgress: initiallyUnlocked ? 1 : 0,
        themeColor: new THREE.Color(floorData.themeColorHex),
      });
    });
    // Toiture vitrée au sommet de l'étage 4
    const roofGeo = new THREE.BoxGeometry(floorWidth + 0.2, 0.18, floorDepth + 0.2);
    const roofMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      transparent: true,
      opacity: 0.55,
      roughness: 0.2,
      metalness: 0.8,
    });
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.y = 4 * floorHeight + 0.09;
    this.buildingGroup.add(roof);
  }
  createFloorExhibits(floorIdx, colorHex, isLit) {
    const group = new THREE.Group();
    const materials = [];
    const animatedMeshes = [];
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: isLit ? 0x334155 : 0x111827,
      roughness: 0.4,
      metalness: 0.6,
    });
    materials.push(pedestalMat);
    // Deux socles par étage
    const positions = [
      [-1.3, 0.45, 0.9],
      [1.2, 0.45, -1.1],
    ];
    positions.forEach((pos, pIdx) => {
      const ped = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.95), pedestalMat);
      ped.position.set(pos[0], pos[1], pos[2]);
      group.add(ped);
      // Artefact 3D thématique au-dessus du socle
      const holoMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: isLit ? 0.75 : 0.03,
        wireframe: pIdx === 1,
        roughness: 0.2,
      });
      materials.push(holoMat);
      let artefactGeo;
      if (floorIdx === 0 && pIdx === 0) {
        // Smartphone / monolith tactile
        artefactGeo = new THREE.BoxGeometry(0.32, 0.56, 0.06);
      } else if (floorIdx === 0 && pIdx === 1) {
        // Nanosatellite
        artefactGeo = new THREE.OctahedronGeometry(0.34, 0);
      } else if (floorIdx === 1) {
        // Double tore / hélice génétique & neurone
        artefactGeo = new THREE.TorusKnotGeometry(0.24, 0.07, 48, 8);
      } else if (floorIdx === 2) {
        // Anneau de fusion / batterie propre
        artefactGeo = new THREE.TorusGeometry(0.3, 0.1, 12, 24);
      } else {
        // Cristal quantique 2046
        artefactGeo = new THREE.IcosahedronGeometry(0.36, 0);
      }
      const mesh = new THREE.Mesh(artefactGeo, holoMat);
      mesh.position.set(pos[0], pos[1] + 0.62, pos[2]);
      group.add(mesh);
      animatedMeshes.push(mesh);
    });
    return { group, materials, animatedMeshes };
  }
  createPadlock3D(colorHex) {
    const lockGroup = new THREE.Group();
    const lockMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xf43f5e,
      emissiveIntensity: 0.85,
      roughness: 0.25,
      metalness: 0.4,
    });
    // Corps du cadenas
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.65, 0.28), lockMat);
    lockGroup.add(body);
    // Anse supérieure du cadenas
    const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 10, 24, Math.PI), lockMat);
    shackle.position.y = 0.32;
    lockGroup.add(shackle);
    // Halo subtil autour du cadenas
    const haloMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.22,
      wireframe: true,
    });
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.72, 12, 12), haloMat);
    lockGroup.add(halo);
    return lockGroup;
  }
  unlockFloorVisual(floorIndex) {
    const floorObj = this.floorObjects[floorIndex];
    if (!floorObj) return;
    floorObj.unlocked = true;
  }
  focusOnFloor(floorIndex) {
    const yCenter = floorIndex * 2.05 + 1.0;
    this.targetLook.set(0, yCenter, 0);
    this.targetZoom = 1.32;
  }
  resetCamera() {
    this.targetSpherical = { radius: 26, theta: Math.PI / 4, phi: Math.PI / 3.1 };
    this.targetLook.set(0, 2.6, 0);
    this.targetZoom = 1.0;
  }
  resetAllFloors() {
    this.floorObjects.forEach((f, idx) => {
      const isFirst = idx === 0;
      f.unlocked = isFirst;
      f.unlockAnimProgress = isFirst ? 1 : 0;
      f.padlock.visible = !isFirst;
      f.padlock.scale.set(1, 1, 1);
      f.pointLight.intensity = isFirst ? 1.8 : 0.08;
      f.slabMat.color.setHex(isFirst ? 0x1e293b : 0x0f172a);
      f.wallMat.color.setHex(isFirst ? 0x1e293b : 0x0d1320);
      f.edgesMat.color.copy(isFirst ? f.themeColor : new THREE.Color(0x1e293b));
      f.exhibitMaterials.forEach((m, mIdx) => {
        if (mIdx === 0) m.color.setHex(isFirst ? 0x334155 : 0x111827);
        else m.emissiveIntensity = isFirst ? 0.75 : 0.03;
      });
    });
    this.resetCamera();
  }
  bindEvents() {
    const dom = this.renderer.domElement;
    const onDown = (x, y) => {
      this.isDragging = true;
      this.dragDistance = 0;
      this.prevPointer = { x, y };
    };
    const onMove = (x, y) => {
      if (!this.isDragging) return;
      const dx = x - this.prevPointer.x;
      const dy = y - this.prevPointer.y;
      this.dragDistance += Math.hypot(dx, dy);
      this.prevPointer = { x, y };
      this.targetSpherical.theta -= dx * 0.0075;
      this.targetSpherical.phi = Math.max(
        0.35,
        Math.min(Math.PI / 2.15, this.targetSpherical.phi - dy * 0.0065)
      );
    };
    const onUp = (x, y) => {
      const wasClick = this.isDragging && this.dragDistance < 6;
      this.isDragging = false;
      if (wasClick) {
        this.handleCanvasClick(x, y);
      }
    };
    dom.addEventListener('mousedown', (e) => onDown(e.clientX, e.clientY));
    window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
    window.addEventListener('mouseup', (e) => onUp(e.clientX, e.clientY));
    dom.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.targetZoom = Math.max(0.75, Math.min(1.85, this.targetZoom - e.deltaY * 0.0008));
      },
      { passive: false }
    );
    // Support tactile mobile/tablette
    dom.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        onDown(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    dom.addEventListener('touchmove', (e) => {
      if (e.touches.length === 1) {
        onMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    dom.addEventListener('touchend', (e) => {
      if (e.changedTouches.length === 1) {
        onUp(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
      }
    });
    window.addEventListener('resize', () => this.onResize());
  }
  handleCanvasClick(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactiveMeshes, false);
    if (hits.length > 0 && typeof hits[0].object.userData.floorIndex === 'number') {
      this.onFloorSelect(hits[0].object.userData.floorIndex);
    }
  }
  onResize() {
    const aspect = window.innerWidth / window.innerHeight;
    this.camera.left = (-this.frustumSize * aspect) / 2;
    this.camera.right = (this.frustumSize * aspect) / 2;
    this.camera.top = this.frustumSize / 2;
    this.camera.bottom = -this.frustumSize / 2;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
  update(delta, elapsed) {
    // Interpolation fluide de la caméra orbitale & du zoom
    this.spherical.theta += (this.targetSpherical.theta - this.spherical.theta) * 0.1;
    this.spherical.phi += (this.targetSpherical.phi - this.spherical.phi) * 0.1;
    this.lookTarget.lerp(this.targetLook, 0.1);
    this.zoomLevel += (this.targetZoom - this.zoomLevel) * 0.1;
    if (Math.abs(this.camera.zoom - this.zoomLevel) > 0.0005) {
      this.camera.zoom = this.zoomLevel;
      this.camera.updateProjectionMatrix();
    }
    const sinPhi = Math.sin(this.spherical.phi);
    this.camera.position.set(
      this.lookTarget.x + this.spherical.radius * sinPhi * Math.sin(this.spherical.theta),
      this.lookTarget.y + this.spherical.radius * Math.cos(this.spherical.phi),
      this.lookTarget.z + this.spherical.radius * sinPhi * Math.cos(this.spherical.theta)
    );
    this.camera.lookAt(this.lookTarget);
    // Respiration légère du diorama entier
    this.buildingGroup.position.y = Math.sin(elapsed * 1.1) * 0.08;
    // Animation par étage (illumination progressive & disparition du cadenas 3D)
    this.floorObjects.forEach((f, idx) => {
      // Rotation continue des artefacts holographiques
      f.exhibitMeshes.forEach((m, mIdx) => {
        m.rotation.y += delta * (0.65 + mIdx * 0.25);
        m.position.y = 1.07 + Math.sin(elapsed * 2.2 + idx + mIdx) * 0.05;
      });
      if (!f.unlocked) {
        // Lévitation du cadenas 3D verrouillé
        f.padlock.rotation.y = elapsed * 1.3 + idx;
        f.padlock.position.y = 1.15 + Math.sin(elapsed * 2.6 + idx) * 0.08;
      } else if (f.unlockAnimProgress < 1) {
        // Transition progressive vers l'état illuminé
        f.unlockAnimProgress = Math.min(1, f.unlockAnimProgress + delta * 1.6);
        const t = f.unlockAnimProgress;
        f.pointLight.intensity = 0.08 + t * 1.85;
        f.slabMat.color.lerpColors(new THREE.Color(0x0f172a), new THREE.Color(0x1e293b), t);
        f.wallMat.color.lerpColors(new THREE.Color(0x0d1320), new THREE.Color(0x1e293b), t);
        f.edgesMat.color.lerpColors(new THREE.Color(0x1e293b), f.themeColor, t);
        f.exhibitMaterials.forEach((m, mIdx) => {
          if (mIdx === 0) m.color.lerpColors(new THREE.Color(0x111827), new THREE.Color(0x334155), t);
          else m.emissiveIntensity = 0.03 + t * 0.78;
        });
        // Disparition animée du cadenas 3D
        if (f.padlock.visible) {
          const s = Math.max(0.001, 1 - t);
          f.padlock.scale.set(s, s, s);
          f.padlock.position.y = 1.15 + t * 0.9;
          f.padlock.rotation.y += delta * 8;
          if (t >= 0.98) {
            f.padlock.visible = false;
          }
        }
      }
    });
    this.renderer.render(this.scene, this.camera);
  }
}
/**
 * 4. CONTRÔLEUR PRINCIPAL DU HUD & DE L'ESCAPE GAME
 */
const DioramaApp = {
  state: {
    sasVerified: false,
    sasIndex: 0,
    selectedSasValue: '',
    activeFloorIndex: 0,
    unlockedFloors: [true, false, false, false],
    codeDigits: [],
    showClues: false,
  },
  diorama: null,
  init() {
    const container = document.getElementById('three-canvas-container');
    this.diorama = new IsometricDioramaScene(container, (clickedFloorIdx) => {
      this.selectFloor(clickedFloorIdx);
    });
    this.renderSasModal();
    this.renderTouchKeypad();
    this.renderAllHud();
  },
  // --- Gestion SAS "To IA or not to BE" ---
  renderSasModal() {
    const challenge = SAS_CHALLENGES[this.state.sasIndex];
    document.getElementById('sas-prompt-text').textContent = challenge.prompt;
    const grid = document.getElementById('sas-options-grid');
    grid.innerHTML = '';
    challenge.options.forEach((opt) => {
      const isSelected = this.state.selectedSasValue === opt.value;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `p-3 rounded-xl text-left font-mono text-xs font-bold border transition cursor-pointer ${
        isSelected
          ? 'bg-cyan-400 text-slate-950 border-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.35)]'
          : 'bg-white/5 text-slate-200 border-white/10 hover:bg-white/10'
      }`;
      btn.textContent = opt.label;
      btn.addEventListener('click', () => {
        this.state.selectedSasValue = opt.value;
        this.renderSasModal();
      });
      grid.appendChild(btn);
    });
  },
  cycleSasChallenge() {
    this.state.sasIndex = (this.state.sasIndex + 1) % SAS_CHALLENGES.length;
    this.state.selectedSasValue = '';
    document.getElementById('sas-feedback-msg').classList.add('hidden');
    this.renderSasModal();
  },
  async submitSasVerification() {
    const fb = document.getElementById('sas-feedback-msg');
    if (!this.state.selectedSasValue) {
      fb.classList.remove('hidden');
      fb.className = 'mt-3 p-2.5 rounded-xl font-mono text-xs font-bold bg-amber-400/20 text-amber-200 border border-amber-400/30';
      fb.textContent = 'Sélectionnez une réponse avant de valider le sas.';
      return;
    }
    const challenge = SAS_CHALLENGES[this.state.sasIndex];
    const res = await BackendBridge.verifyCaptcha(challenge.id, this.state.selectedSasValue);
    fb.classList.remove('hidden');
    if (res.valid) {
      fb.className = 'mt-3 p-2.5 rounded-xl font-mono text-xs font-bold bg-emerald-400/20 text-emerald-200 border border-emerald-400/30';
      fb.textContent = res.message;
      setTimeout(() => this.openMuseumAfterSas(), 350);
    } else {
      fb.className = 'mt-3 p-2.5 rounded-xl font-mono text-xs font-bold bg-rose-500/20 text-rose-200 border border-rose-400/30';
      fb.textContent = res.message;
      const card = document.getElementById('sas-modal-card');
      card.classList.remove('animate-shake');
      void card.offsetWidth;
      card.classList.add('animate-shake');
    }
  },
  bypassSasDemo() {
    this.openMuseumAfterSas();
  },
  openMuseumAfterSas() {
    this.state.sasVerified = true;
    const overlay = document.getElementById('sas-modal-overlay');
    overlay.classList.add('opacity-0', 'pointer-events-none');
    setTimeout(() => overlay.classList.add('hidden'), 300);
    this.diorama.focusOnFloor(0);
  },
  // --- Navigation entre étages ---
  selectFloor(floorIndex) {
    this.state.activeFloorIndex = floorIndex;
    this.diorama.focusOnFloor(floorIndex);
    this.renderAllHud();
  },
  resetCameraView() {
    this.diorama.resetCamera();
  },
  toggleClues() {
    this.state.showClues = !this.state.showClues;
    this.renderLeftDrawer();
  },
  // --- Clavier 4 chiffres "CODE SALLE" ---
  renderTouchKeypad() {
    const grid = document.getElementById('touch-keypad-grid');
    grid.innerHTML = '';
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
    keys.forEach((k) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = k;
      const isCtrl = k === 'C' || k === '⌫';
      btn.className = `py-2 rounded-xl font-mono text-sm font-bold border transition cursor-pointer ${
        isCtrl
          ? 'bg-rose-500/15 text-rose-300 border-rose-400/30 hover:bg-rose-500/25'
          : 'bg-white/5 text-white border-white/10 hover:bg-cyan-400/20 hover:border-cyan-400/40'
      }`;
      btn.addEventListener('click', () => this.pressDigit(k));
      grid.appendChild(btn);
    });
  },
  pressDigit(key) {
    if (key === 'C') {
      this.state.codeDigits = [];
    } else if (key === '⌫') {
      this.state.codeDigits.pop();
    } else if (this.state.codeDigits.length < 4) {
      this.state.codeDigits.push(key);
    }
    this.updateCodeSlots();
  },
  updateCodeSlots() {
    const slots = document.querySelectorAll('#code-slots-row .code-slot');
    slots.forEach((slot, idx) => {
      slot.textContent = this.state.codeDigits[idx] ?? '_';
    });
  },
  async submitRoomCode() {
    const msgEl = document.getElementById('keypad-status-msg');
    const entered = this.state.codeDigits.join('');
    // Détermine le prochain étage verrouillé à ouvrir (ou l'étage actif s'il est verrouillé)
    let targetFloorIdx = this.state.unlockedFloors.findIndex((u) => !u);
    if (targetFloorIdx === -1) {
      msgEl.classList.remove('hidden');
      msgEl.className = 'mt-2.5 p-2 rounded-xl font-mono text-[11px] font-bold text-center bg-emerald-400/20 text-emerald-200 border border-emerald-400/30';
      msgEl.textContent = 'Tous les étages du Chrono-Musée 2046 sont déjà illuminés !';
      return;
    }
    // L'énigme de l'étage précédent (targetFloorIdx - 1) déverrouille targetFloorIdx
    const puzzleFloor = MUSEUM_FLOORS[Math.max(0, targetFloorIdx - 1)];
    if (entered.length < 4) {
      msgEl.classList.remove('hidden');
      msgEl.className = 'mt-2.5 p-2 rounded-xl font-mono text-[11px] font-bold text-center bg-amber-400/20 text-amber-200 border border-amber-400/30';
      msgEl.textContent = 'Entrez les 4 chiffres du code.';
      return;
    }
    const res = await BackendBridge.unlockRoom(puzzleFloor.id, entered);
    msgEl.classList.remove('hidden');
    if (res.unlocked) {
      this.state.unlockedFloors[targetFloorIdx] = true;
      this.state.codeDigits = [];
      this.updateCodeSlots();
      // Illumination 3D progressive + disparition du cadenas 3D
      this.diorama.unlockFloorVisual(targetFloorIdx);
      this.selectFloor(targetFloorIdx);
      msgEl.className = 'mt-2.5 p-2 rounded-xl font-mono text-[11px] font-bold text-center bg-emerald-400/20 text-emerald-200 border border-emerald-400/30';
      msgEl.textContent = `Étage 0${targetFloorIdx + 1} illuminé et déverrouillé !`;
    } else {
      this.state.codeDigits = [];
      this.updateCodeSlots();
      msgEl.className = 'mt-2.5 p-2 rounded-xl font-mono text-[11px] font-bold text-center bg-rose-500/20 text-rose-200 border border-rose-400/30';
      msgEl.textContent = res.message;
      const card = document.getElementById('keypad-card');
      card.classList.remove('animate-shake');
      void card.offsetWidth;
      card.classList.add('animate-shake');
    }
  },
  // --- Rendu synchronisé du HUD ---
  renderAllHud() {
    this.renderFloorPills();
    this.renderLeftDrawer();
    this.renderKeypadHeader();
    this.updateCodeSlots();
  },
  renderFloorPills() {
    const nav = document.getElementById('floor-nav-pills');
    nav.innerHTML = '';
    MUSEUM_FLOORS.forEach((f, idx) => {
      const unlocked = this.state.unlockedFloors[idx];
      const active = this.state.activeFloorIndex === idx;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `px-2.5 py-1.5 rounded-xl font-mono text-xs font-bold transition cursor-pointer ${
        active
          ? 'bg-cyan-400 text-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.4)]'
          : unlocked
          ? 'bg-white/10 text-white hover:bg-white/20'
          : 'bg-slate-900/80 text-slate-500 hover:text-slate-300'
      }`;
      btn.textContent = `E${f.number} ${unlocked ? '●' : '🔒'}`;
      btn.title = `${f.title} (${f.era})`;
      btn.addEventListener('click', () => this.selectFloor(idx));
      nav.appendChild(btn);
    });
  },
  renderLeftDrawer() {
    const floor = MUSEUM_FLOORS[this.state.activeFloorIndex];
    const isUnlocked = this.state.unlockedFloors[this.state.activeFloorIndex];
    const badge = document.getElementById('drawer-floor-badge');
    badge.textContent = `ÉTAGE ${floor.number} • ${floor.era} ${isUnlocked ? '• OUVERT' : '• VERROUILLÉ'}`;
    badge.className = `font-mono text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${floor.accentCss}`;
    document.getElementById('drawer-floor-title').textContent = floor.title;
    document.getElementById('drawer-floor-subtitle').textContent = floor.subtitle;
    const clueBtn = document.getElementById('btn-toggle-clues');
    clueBtn.textContent = this.state.showClues ? 'Indices : ON ✓' : 'Indices : OFF';
    const list = document.getElementById('drawer-inventions-list');
    list.innerHTML = '';
    floor.inventions.forEach((inv) => {
      const item = document.createElement('article');
      item.className = 'rounded-2xl bg-slate-950/65 border border-white/10 p-3.5 space-y-2';
      const clueStyle = this.state.showClues
        ? 'bg-amber-400/20 text-amber-200 border border-amber-400/40'
        : 'bg-white/5 text-slate-400 border border-white/5';
      item.innerHTML = `
        <div class="flex items-center justify-between gap-2">
          <span class="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-cyan-400/15 text-cyan-300">
            ${inv.year}
          </span>
          <span class="font-mono text-[10px] uppercase tracking-wider text-slate-400">
            ${inv.tag}
          </span>
        </div>
        <h3 class="font-display text-sm font-bold text-white">
          ${inv.title}
        </h3>
        <p class="text-xs text-slate-300 leading-relaxed">
          ${inv.desc}
        </p>
        <div class="p-2 rounded-xl font-mono text-[11px] transition ${clueStyle}">
          ${inv.clue}
        </div>
      `;
      list.appendChild(item);
    });
  },
  renderKeypadHeader() {
    const nextLockedIdx = this.state.unlockedFloors.findIndex((u) => !u);
    const targetBadge = document.getElementById('keypad-target-badge');
    const riddleEl = document.getElementById('keypad-riddle-hint');
    const unlockBtn = document.getElementById('btn-unlock-floor');
    if (nextLockedIdx === -1) {
      targetBadge.textContent = 'MUSÉE 100% OUVERT';
      riddleEl.textContent = 'Félicitations ! Les 4 étages chronologiques (2006–2046) sont illuminés.';
      unlockBtn.textContent = 'Archive 2046 Complète ✓';
    } else {
      const sourceFloor = MUSEUM_FLOORS[Math.max(0, nextLockedIdx - 1)];
      targetBadge.textContent = `ÉTAGE 0${nextLockedIdx} → 0${nextLockedIdx + 1}`;
      riddleEl.textContent = sourceFloor.riddle;
      unlockBtn.textContent = `Déverrouiller Étage 0${nextLockedIdx + 1} →`;
    }
  },
  resetExperience() {
    this.state.sasVerified = false;
    this.state.sasIndex = 0;
    this.state.selectedSasValue = '';
    this.state.activeFloorIndex = 0;
    this.state.unlockedFloors = [true, false, false, false];
    this.state.codeDigits = [];
    this.state.showClues = false;
    document.getElementById('sas-feedback-msg').classList.add('hidden');
    document.getElementById('keypad-status-msg').classList.add('hidden');
    const overlay = document.getElementById('sas-modal-overlay');
    overlay.classList.remove('hidden', 'opacity-0', 'pointer-events-none');
    this.diorama.resetAllFloors();
    this.renderSasModal();
    this.renderAllHud();
  },
};
// Support clavier physique (chiffres 0-9, Backspace, Enter) pour le widget CODE SALLE
window.addEventListener('keydown', (e) => {
  if (!DioramaApp.state.sasVerified) return;
  if (e.key >= '0' && e.key <= '9') {
    DioramaApp.pressDigit(e.key);
  } else if (e.key === 'Backspace') {
    DioramaApp.pressDigit('⌫');
  } else if (e.key === 'Enter') {
    DioramaApp.submitRoomCode();
  }
});
// Démarrage de la scène et de la boucle d'animation après chargement complet
window.onload = function () {
  DioramaApp.init();
  function animateLoop() {
    requestAnimationFrame(animateLoop);
    const delta = DioramaApp.diorama.clock.getDelta();
    const elapsed = DioramaApp.diorama.clock.elapsedTime;
    DioramaApp.diorama.update(delta, elapsed);
  }
  animateLoop();
};