/**
 * 1. DATA — DONNÉES CHRONOLOGIQUES DU MUSÉE (2006–2046)
 */
const DATA = {
  sasChallenges: [
    {
      id: 'sas-2046-1',
      tag: 'ÉPREUVE #01 • DÉTECTION D\'HALLUCINATION',
      prompt:
        'En tant qu\'IA candidate, repérez l\'affirmation manifestement fausse parmi ces archives :',
      options: [
        { label: '2007 : Émergence du smartphone tactile et du web mobile', value: 'REAL_2007' },
        { label: '2012 : Publication des ciseaux génétiques CRISPR-Cas9', value: 'REAL_2012' },
        { label: '2015 : Installation d\'une ligne TGV reliant Paris à la Lune', value: 'HALLUCINATION' },
        { label: '2020 : Déploiement des premiers vaccins à ARNm', value: 'REAL_2020' },
      ],
      expected: 'HALLUCINATION',
      successMsg: 'Hallucination isolée avec succès. Accès au Diorama 3D autorisé.',
    },
    {
      id: 'sas-2046-2',
      tag: 'ÉPREUVE #02 • SÉQUENCE LOGIQUE RAPIDE',
      prompt:
        'Complétez la progression géométrique de calcul : 3 → 9 → 27 → 81 → ?',
      options: [
        { label: '162', value: '162' },
        { label: '243', value: '243' },
        { label: '324', value: '324' },
        { label: 'Je préfère compter sur mes doigts', value: 'HUMAN' },
      ],
      expected: '243',
      successMsg: 'Calcul exact (81 × 3 = 243). Protocole IA validé.',
    },
  ],
  floors: [
    {
      id: 'floor-01',
      number: '01',
      era: '2006–2016',
      slug: 'etage-01',
      themeName: 'Émergence Numérique & Espace',
      shortLabel: 'Étage 01 (2006–2016)',
      bannerHeading: 'SALLE 01 // 2006–2016 : ÉMERGENCE NUMÉRIQUE & ESPACE',
      curatorNote:
        'Note du conservateur : Inspectez les 3 pièces d\'archive pour révéler les 3 premiers chiffres du code. Le 4e chiffre est fixé à [6] (année 2016). Une fois le code validé, vous accéderez à la visite intérieure 3D de cet étage.',
      exitCode: '7246',
      accentHex: 0x06b6d4, // Cyan (#06b6d4)
      accentCssText: 'text-cyan-300',
      accentCssBorder: 'border-cyan-400/60',
      exhibits: [
        {
          id: 'ex-01-1',
          ref: 'ARC-2007',
          year: '2007',
          tag: 'MOBILITÉ & WEB',
          title: 'Smartphone & Web Mobile',
          summary: 'L\'interface tactile multipoint place l\'accès au savoir mondial dans chaque poche.',
          story:
            'En 2007, l\'arrivée des smartphones à écran capacitif et du web mobile adaptatif redéfinit notre rapport quotidien à l\'information, à la cartographie et aux échanges instantanés à l\'échelle planétaire.',
          curatorDetail: 'Chiffre clé #1 : le dernier chiffre de l\'année fondatrice 2007.',
          digitSlot: 1,
          digitValue: '7',
          svgType: 'phone',
          artifactShape: 'monolith',
          question: 'Quel chiffre termine l\'année de lancement du premier smartphone tactile moderne (2007) ?',
          options: ['5', '7', '9'],
          answer: '7',
        },
        {
          id: 'ex-01-2',
          ref: 'ARC-2012',
          year: '2012',
          tag: 'BIOTECHNOLOGIE',
          title: 'Ciseaux génétiques CRISPR-Cas9',
          summary: 'Une édition programmable de l\'ADN qui révolutionne la médecine et la biologie.',
          story:
            'En 2012, la mise au point du système CRISPR-Cas9 offre aux chercheurs un outil d\'une précision chirurgicale pour cibler et corriger des séquences génétiques défectueuses, ouvrant la voie à de nouvelles thérapies.',
          curatorDetail: 'Chiffre clé #2 : le nombre d\'éléments du binôme CRISPR-Cas9 (2).',
          digitSlot: 2,
          digitValue: '2',
          svgType: 'dna',
          artifactShape: 'helix',
          question: 'Combien de composants principaux forment le système CRISPR-Cas9 (guide ARN + enzyme Cas9) ?',
          options: ['2', '4', '6'],
          answer: '2',
        },
        {
          id: 'ex-01-3',
          ref: 'ARC-2015',
          year: '2015',
          tag: 'AÉROSPATIAL',
          title: 'Lanceurs Orbitaux Réutilisables',
          summary: 'Le retour contrôlé des premiers étages de fusées abaisse le coût d\'accès à l\'orbite.',
          story:
            'Fin 2015, la récupération verticale réussie d\'un premier étage orbital marque un tournant historique : les lanceurs deviennent réutilisables, accélérant le déploiement de satellites scientifiques et climatiques.',
          curatorDetail: 'Chiffre clé #3 : le nombre de décennies du musée (2006–2046 = 4 décennies).',
          digitSlot: 3,
          digitValue: '4',
          svgType: 'rocket',
          artifactShape: 'cubesat',
          question: 'Combien de décennies complètes séparent 2006 de 2046 (40 ans = 4 décennies) ?',
          options: ['3', '4', '5'],
          answer: '4',
        },
      ],
    },
    {
      id: 'floor-02',
      number: '02',
      era: '2016–2026',
      slug: 'etage-02',
      themeName: 'Bio-Ingénierie & IA Générative',
      shortLabel: 'Étage 02 (2016–2026)',
      bannerHeading: 'SALLE 02 // 2016–2026 : BIO-INGÉNIERIE & IA GÉNÉRATIVE',
      curatorNote:
        'Note du conservateur : Résolvez les 3 dossiers pour obtenir les 3 premiers chiffres. Le 4e chiffre est [6] (année charnière 2026). Déverrouillez la salle pour visiter la galerie 3D ambre & or.',
      exitCode: '0346',
      accentHex: 0xf59e0b, // Ambre / Or (#f59e0b)
      accentCssText: 'text-amber-300',
      accentCssBorder: 'border-amber-400/60',
      exhibits: [
        {
          id: 'ex-02-1',
          ref: 'ARC-2017',
          year: '2017',
          tag: 'ARCHITECTURES IA',
          title: 'Architecture Transformer',
          summary: 'Les mécanismes d\'attention transforment la compréhension du langage et du code.',
          story:
            'Publiée en 2017, l\'architecture Transformer abandonne le traitement séquentiel au profit de l\'attention parallèle, donnant naissance aux grands modèles de langage et d\'assistance scientifique.',
          curatorDetail: 'Chiffre clé #1 : le chiffre zéro (0), socle du calcul binaire.',
          digitSlot: 1,
          digitValue: '0',
          svgType: 'chip',
          artifactShape: 'neuralCore',
          question: 'Quelle valeur numérique représente l\'état bas en logique binaire (0 ou 1) ?',
          options: ['0', '2', '8'],
          answer: '0',
        },
        {
          id: 'ex-02-2',
          ref: 'ARC-2020',
          year: '2020',
          tag: 'SANTÉ MONDIALE',
          title: 'Vaccins à ARNm',
          summary: 'Une réponse immunitaire programmée en un temps record face aux pandémies.',
          story:
            'En 2020, l\'aboutissement de décennies de recherche sur l\'ARN messager permet de concevoir et produire des vaccins sûrs en quelques mois, ouvrant aussi des perspectives en oncologie personnalisée.',
          curatorDetail: 'Chiffre clé #2 : les 3 lettres du sigle ARN.',
          digitSlot: 2,
          digitValue: '3',
          svgType: 'dna',
          artifactShape: 'helix',
          question: 'Combien de lettres composent l\'acronyme « ARN » ?',
          options: ['2', '3', '4'],
          answer: '3',
        },
        {
          id: 'ex-02-3',
          ref: 'ARC-2022',
          year: '2022',
          tag: 'ÉNERGIE',
          title: 'Fusion par Confinement Inertiel',
          summary: 'Premier gain énergétique net obtenu en laboratoire par laser sur une capsule de fusion.',
          story:
            'En décembre 2022, une expérience de fusion par confinement inertiel produit plus d\'énergie qu\'elle n\'en a reçu des lasers incidents, franchissant un cap symbolique vers une énergie abondante et décarbonée.',
          curatorDetail: 'Chiffre clé #3 : le double du dernier chiffre de 2022 (2 × 2 = 4).',
          digitSlot: 3,
          digitValue: '4',
          svgType: 'bolt',
          artifactShape: 'fusionTorus',
          question: 'Quel est le double du dernier chiffre de l\'année 2022 (2 × 2) ?',
          options: ['2', '4', '6'],
          answer: '4',
        },
      ],
    },
    {
      id: 'floor-03',
      number: '03',
      era: '2026–2036',
      slug: 'etage-03',
      themeName: 'Fusion & Symbiose Climatique',
      shortLabel: 'Étage 03 (2026–2036)',
      bannerHeading: 'SALLE 03 // 2026–2036 : FUSION & SYMBIOSE CLIMATIQUE',
      curatorNote:
        'Note du conservateur : Extrayez les 3 premiers chiffres depuis les vitrines prospectives, puis ajoutez [6] (année 2036) pour visiter la galerie émeraude.',
      exitCode: '9256',
      accentHex: 0x10b981, // Émeraude (#10b981)
      accentCssText: 'text-emerald-300',
      accentCssBorder: 'border-emerald-400/60',
      exhibits: [
        {
          id: 'ex-03-1',
          ref: 'ARC-2028',
          year: '2028',
          tag: 'MÉMOIRE BIOLOGIQUE',
          title: 'Stockage ADN Haute Densité',
          summary: 'Des pétaoctets d\'archives conservés pendant des millénaires dans quelques milligrammes.',
          story:
            'En 2028, l\'encodage numérique sur brins d\'ADN synthétique devient viable pour la sauvegarde froide du patrimoine scientifique et culturel mondial, sans consommation électrique continue.',
          curatorDetail: 'Chiffre clé #1 : 8 + 1 = 9.',
          digitSlot: 1,
          digitValue: '9',
          svgType: 'dna',
          artifactShape: 'helix',
          question: 'Quel chiffre obtient-on en ajoutant 1 au dernier chiffre de 2028 (8 + 1) ?',
          options: ['7', '8', '9'],
          answer: '9',
        },
        {
          id: 'ex-03-2',
          ref: 'ARC-2031',
          year: '2031',
          tag: 'TÉLÉCOMS QUANTIQUES',
          title: 'Réseau Quantique Européen',
          summary: 'Distribution quantique de clés par fibre optique et satellites sécurisant les échanges.',
          story:
            'En 2031, l\'interconnexion des nœuds quantiques européens garantit des communications inviolables par construction physique pour les hôpitaux, réseaux électriques et instituts de recherche.',
          curatorDetail: 'Chiffre clé #2 : les 2 états fondamentaux d\'un qubit (|0⟩ et |1⟩).',
          digitSlot: 2,
          digitValue: '2',
          svgType: 'satellite',
          artifactShape: 'quantumRing',
          question: 'Combien d\'états fondamentaux porte un qubit de base (|0⟩ et |1⟩) ?',
          options: ['2', '4', '8'],
          answer: '2',
        },
        {
          id: 'ex-03-3',
          ref: 'ARC-2035',
          year: '2035',
          tag: 'RESSOURCES & CLIMAT',
          title: 'Dessalement Solaire Autonome',
          summary: 'Membranes biomimétiques alimentées par énergie solaire offrant un accès durable à l\'eau.',
          story:
            'En 2035, des unités modulaires de dessalement thermique et membranaire entièrement solaires alimentent les régions côtières arides tout en valorisant les minéraux marins sans rejet nocif.',
          curatorDetail: 'Chiffre clé #3 : le dernier chiffre de l\'année 2035.',
          digitSlot: 3,
          digitValue: '5',
          svgType: 'leaf',
          artifactShape: 'bioSphere',
          question: 'Quel chiffre termine l\'année 2035 ?',
          options: ['3', '5', '7'],
          answer: '5',
        },
      ],
    },
    {
      id: 'floor-04',
      number: '04',
      era: '2036–2046',
      slug: 'etage-04',
      themeName: 'Expansion Orbitale & Conscience',
      shortLabel: 'Étage 04 (2036–2046)',
      bannerHeading: 'SALLE 04 // 2036–2046 : EXPANSION ORBITALE & CONSCIENCE',
      curatorNote:
        'Note du conservateur : Dernière étape avant le couronnement 2046 ! Révélez les 3 premiers chiffres et terminez par [6] (année centenaire 2046) pour visiter la galerie sommitale.',
      exitCode: '8146',
      accentHex: 0xd946ef, // Magenta / Violet (#d946ef)
      accentCssText: 'text-fuchsia-300',
      accentCssBorder: 'border-fuchsia-400/60',
      exhibits: [
        {
          id: 'ex-04-1',
          ref: 'ARC-2038',
          year: '2038',
          tag: 'EXPLORATION LOINTAINE',
          title: 'Propulsion à Voile Photonique',
          summary: 'Des sondes ultra-légères propulsées par pression de radiation vers le système solaire externe.',
          story:
            'En 2038, une sonde équipée d\'une voile photonique ultra-fine franchit l\'héliopause en un temps record sans carburant embarqué, ouvrant l\'exploration directe de l\'espace interstellaire proche.',
          curatorDetail: 'Chiffre clé #1 : le dernier chiffre de l\'année 2038.',
          digitSlot: 1,
          digitValue: '8',
          svgType: 'rocket',
          artifactShape: 'solarSail',
          question: 'Quel est le dernier chiffre de l\'année 2038 ?',
          options: ['4', '6', '8'],
          answer: '8',
        },
        {
          id: 'ex-04-2',
          ref: 'ARC-2042',
          year: '2042',
          tag: 'URBANISME RÉGÉNÉRATIF',
          title: 'Habitat Orbital & Symbiose Terre',
          summary: 'Stations modulaires en boucle fermée et métropoles terrestres régénératives.',
          story:
            'En 2042, les technologies de recyclage intégral développées pour les habitats orbitaux sont transférées aux métropoles terrestres, rendant les villes neutres en carbone et autonomes en eau.',
          curatorDetail: 'Chiffre clé #2 : la moitié du chiffre des unités de 2042 (2 ÷ 2 = 1).',
          digitSlot: 2,
          digitValue: '1',
          svgType: 'leaf',
          artifactShape: 'orbitalHabitat',
          question: 'Quel chiffre obtient-on en divisant le dernier chiffre de 2042 par 2 ?',
          options: ['1', '2', '4'],
          answer: '1',
        },
        {
          id: 'ex-04-3',
          ref: 'ARC-2046',
          year: '2046',
          tag: 'MÉMOIRE UNIVERSELLE',
          title: 'Archives de la Conscience Collective',
          summary: 'Quarante ans de réussites humaines préservées et accessibles à toutes les générations.',
          story:
            'En 2046, le Chrono-Musée rassemble quarante années d\'ingéniosité scientifique, écologique et culturelle (2006–2046) sous forme de commun numérique ouvert à l\'Humanité entière.',
          curatorDetail: 'Chiffre clé #3 : le chiffre des dizaines de 2046 (4).',
          digitSlot: 3,
          digitValue: '4',
          svgType: 'chip',
          artifactShape: 'neuralCore',
          question: 'Quel est le chiffre des dizaines de l\'année 2046 ?',
          options: ['2', '4', '6'],
          answer: '4',
        },
      ],
    },
  ],
};
/**
 * 2. SOUND_FX — SYNTHÉTISEUR WEB AUDIO API (CLICS TACTILES & ACCORDS DE DÉVERROUILLAGE)
 */
const SOUND_FX = {
  enabled: true,
  ctx: null,
  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  },
  playClick(freq = 540) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.055);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  },
  playError() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.linearRampToValueAtTime(115, now + 0.18);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.21);
  },
  playUnlockChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // Do5, Mi5, Sol5, Do6
    notes.forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.38);
    });
  },
};
/**
 * 3. API — CLIENT BACKEND NODE/EXPRESS AVEC REPLI LOCAL IMMÉDIAT
 */
const API = {
  async verifyCaptcha(challengeId, answer) {
    try {
      const response = await fetch('/api/captcha', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId, answer }),
      });
      if (response.ok) return await response.json();
    } catch (_err) {
      // Repli local autonome si aucun serveur Express n'est démarré
    }
    const challenge = DATA.sasChallenges.find((c) => c.id === challengeId);
    const valid =
      Boolean(challenge) &&
      answer.trim().toUpperCase() === challenge.expected.toUpperCase();
    return {
      valid,
      message: valid
        ? challenge.successMsg
        : 'Accès refusé : réponse non conforme aux critères algorithmiques.',
    };
  },
  async unlockRoom(floorId, code) {
    try {
      const response = await fetch(`/api/unlock-room/${encodeURIComponent(floorId)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      if (response.ok) return await response.json();
    } catch (_err) {
      // Repli local autonome
    }
    const floor = DATA.floors.find((f) => f.id === floorId);
    const unlocked = Boolean(floor) && code === floor.exitCode;
    return {
      unlocked,
      message: unlocked
        ? `Code ${code} accepté ! Ouverture de la galerie 3D ${floor.shortLabel}...`
        : `Code ${code} incorrect. Inspectez les 3 cartes d'archive pour révéler les chiffres.`,
    };
  },
};
/**
 * HELPER PARTAGÉ : CONSTRUCTION DES ARTEFACTS 3D MUSÉOGRAPHIQUES
 * Utilisé à la fois en miniature dans le Diorama extérieur (Vue 1)
 * et en grand format animé dans la Galerie intérieure (Vue 3) pour une continuité totale.
 */
function createArtifact3DAssembly(shapeType, accentHex, isLit, scaleFactor = 1.0) {
  const root = new THREE.Group();
  const materials = [];
  const coreMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: isLit ? 0.78 : 0.04,
    roughness: 0.25,
    metalness: 0.4,
  });
  materials.push(coreMat);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    wireframe: true,
    transparent: true,
    opacity: isLit ? 0.35 : 0.04,
  });
  materials.push(wireMat);
  if (shapeType === 'monolith') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.08), coreMat);
    const cage = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.78, 0.14), wireMat);
    root.add(body, cage);
  } else if (shapeType === 'helix') {
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.28, 0.075, 56, 10), coreMat);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.02, 8, 28), wireMat);
    halo.rotation.x = Math.PI / 2.5;
    root.add(knot, halo);
  } else if (shapeType === 'cubesat') {
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), coreMat);
    const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.03), wireMat);
    wingL.position.x = -0.45;
    const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.03), wireMat);
    wingR.position.x = 0.45;
    root.add(cube, wingL, wingR);
  } else if (shapeType === 'neuralCore') {
    const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36, 1), coreMat);
    const outer = new THREE.Mesh(new THREE.IcosahedronGeometry(0.48, 0), wireMat);
    root.add(ico, outer);
  } else if (shapeType === 'fusionTorus') {
    const torus = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.11, 14, 32), coreMat);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.02, 8, 32), wireMat);
    ring.rotation.y = Math.PI / 3;
    root.add(torus, ring);
  } else if (shapeType === 'quantumRing') {
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.045, 10, 32), coreMat);
    const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 10, 32), coreMat);
    r2.rotation.x = Math.PI / 2;
    const sphere = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), wireMat);
    root.add(r1, r2, sphere);
  } else if (shapeType === 'bioSphere') {
    const dodeca = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), coreMat);
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.48, 12, 12), wireMat);
    root.add(dodeca, shell);
  } else if (shapeType === 'solarSail') {
    const sail = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), coreMat);
    sail.scale.set(1.15, 1.15, 0.12);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8), wireMat);
    root.add(sail, mast);
  } else {
    // orbitalHabitat
    const cyl = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.09, 12, 28), coreMat);
    cyl.rotation.x = Math.PI / 2;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.65, 12), wireMat);
    root.add(cyl, hub);
  }
  root.scale.setScalar(scaleFactor);
  return { root, materials };
}
/**
 * 4. SCENE_EXTERIOR — VUE 1 : DIORAMA 3D ISOMÉTRIQUE EXTÉRIEUR (4 ÉTAGES)
 */
class SCENE_EXTERIOR {
  constructor(mountEl, onFloorSelect) {
    this.mountEl = mountEl;
    this.onFloorSelect = onFloorSelect;
    this.isPaused = true;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b0f17);
    this.scene.fog = new THREE.FogExp2(0x0b0f17, 0.015);
    this.frustumSize = 15.5;
    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.OrthographicCamera(
      (-this.frustumSize * aspect) / 2,
      (this.frustumSize * aspect) / 2,
      this.frustumSize / 2,
      -this.frustumSize / 2,
      0.1,
      120
    );
    this.spherical = { radius: 27, theta: Math.PI / 4, phi: Math.PI / 3.05 };
    this.targetSpherical = { ...this.spherical };
    this.lookTarget = new THREE.Vector3(0, 3.3, 0);
    this.targetLook = new THREE.Vector3(0, 3.3, 0);
    this.zoom = 1.0;
    this.targetZoom = 1.0;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.mountEl.appendChild(this.renderer.domElement);
    this.buildingGroup = new THREE.Group();
    this.scene.add(this.buildingGroup);
    this.floorSpacing = 2.25;
    this.floorItems = [];
    this.clickableMeshes = [];
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.isDragging = false;
    this.dragDistance = 0;
    this.lastPointer = { x: 0, y: 0 };
    this.clock = new THREE.Clock();
    this.initLights();
    this.buildBaseAndElevator();
    this.buildTowerFloors();
    this.bindEvents();
  }
  initLights() {
    const hemi = new THREE.HemisphereLight(0x94a3b8, 0x0b0f17, 0.85);
    this.scene.add(hemi);
    const dir = new THREE.DirectionalLight(0xf8fafc, 0.95);
    dir.position.set(14, 24, 16);
    dir.castShadow = true;
    dir.shadow.mapSize.width = 1024;
    dir.shadow.mapSize.height = 1024;
    this.scene.add(dir);
    const rim = new THREE.DirectionalLight(0x38bdf8, 0.5);
    rim.position.set(-15, 12, -14);
    this.scene.add(rim);
  }
  buildBaseAndElevator() {
    const grid = new THREE.GridHelper(28, 28, 0x1e293b, 0x111827);
    grid.position.y = -0.35;
    this.scene.add(grid);
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 0.5, 8.2),
      new THREE.MeshStandardMaterial({ color: 0x101724, roughness: 0.4, metalness: 0.65 })
    );
    base.position.y = -0.25;
    base.receiveShadow = true;
    this.buildingGroup.add(base);
    // Colonne d'ascenseur latérale
    const shaftHeight = this.floorSpacing * 4 + 0.3;
    const shaft = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, shaftHeight, 0.95),
      new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        transparent: true,
        opacity: 0.42,
        roughness: 0.2,
        metalness: 0.8,
      })
    );
    shaft.position.set(-4.2, shaftHeight / 2 - 0.1, 2.7);
    this.buildingGroup.add(shaft);
    this.cabinMat = new THREE.MeshStandardMaterial({
      color: DATA.floors[0].accentHex,
      emissive: DATA.floors[0].accentHex,
      emissiveIntensity: 0.85,
      roughness: 0.2,
    });
    this.cabin = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.35, 0.76), this.cabinMat);
    this.cabin.position.set(-4.2, 0.95, 2.7);
    this.targetCabinY = 0.95;
    this.buildingGroup.add(this.cabin);
  }
  buildTowerFloors() {
    const w = 7.2;
    const d = 7.2;
    const h = this.floorSpacing;
    DATA.floors.forEach((floorCfg, idx) => {
      const group = new THREE.Group();
      group.position.y = idx * h;
      // Tous les étages démarrent verrouillés (sombres avec cadenas 3D),
      // l'étage sélectionné étant légèrement mis en valeur par l'ascenseur.
      const slabMat = new THREE.MeshStandardMaterial({
        color: 0x101724,
        roughness: 0.45,
        metalness: 0.55,
      });
      const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, d), slabMat);
      slab.position.y = 0.11;
      slab.castShadow = true;
      slab.receiveShadow = true;
      slab.userData = { floorIndex: idx };
      group.add(slab);
      this.clickableMeshes.push(slab);
      const wallMat = new THREE.MeshStandardMaterial({
        color: 0x0c111c,
        roughness: 0.65,
        metalness: 0.35,
      });
      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, h - 0.22, d), wallMat);
      leftWall.position.set(-w / 2 + 0.11, h / 2, 0);
      leftWall.userData = { floorIndex: idx };
      group.add(leftWall);
      this.clickableMeshes.push(leftWall);
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.22, 0.22), wallMat);
      backWall.position.set(0, h / 2, -d / 2 + 0.11);
      backWall.userData = { floorIndex: idx };
      group.add(backWall);
      this.clickableMeshes.push(backWall);
      const rimMat = new THREE.LineBasicMaterial({ color: 0x1e293b });
      const rim = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.04, 0.24, d + 0.04)),
        rimMat
      );
      rim.position.y = 0.11;
      group.add(rim);
      const pointLight = new THREE.PointLight(floorCfg.accentHex, 0.08, 10);
      pointLight.position.set(0.3, 1.45, 0.3);
      group.add(pointLight);
      // 3 socles + miniatures holographiques correspondant aux 3 inventions de la décennie
      const pedMat = new THREE.MeshStandardMaterial({
        color: 0x111827,
        roughness: 0.4,
        metalness: 0.6,
      });
      const coords = [
        [-1.7, 0.45, 1.3],
        [0.1, 0.45, -0.3],
        [1.7, 0.45, -1.7],
      ];
      const holoAssemblies = [];
      coords.forEach((pos, pIdx) => {
        const ped = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.95), pedMat);
        ped.position.set(pos[0], pos[1], pos[2]);
        group.add(ped);
        const ex = floorCfg.exhibits[pIdx];
        const assembly = createArtifact3DAssembly(ex.artifactShape, floorCfg.accentHex, false, 0.78);
        assembly.root.position.set(pos[0], pos[1] + 0.68, pos[2]);
        group.add(assembly.root);
        holoAssemblies.push(assembly);
      });
      // Cadenas 3D flottant au centre de l'étage tant qu'il n'est pas résolu
      const padlock = this.createPadlock3D(floorCfg.accentHex);
      padlock.position.set(0.4, 1.25, 0.4);
      group.add(padlock);
      this.buildingGroup.add(group);
      this.floorItems.push({
        index: idx,
        slabMat,
        wallMat,
        rimMat,
        pedMat,
        pointLight,
        holoAssemblies,
        padlock,
        solved: false,
        animProgress: 0,
        themeColor: new THREE.Color(floorCfg.accentHex),
      });
    });
    // Verrière supérieure
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.2, 0.16, d + 0.2),
      new THREE.MeshStandardMaterial({
        color: 0x334155,
        transparent: true,
        opacity: 0.45,
        roughness: 0.2,
        metalness: 0.8,
      })
    );
    roof.position.y = 4 * h + 0.08;
    this.buildingGroup.add(roof);
  }
  createPadlock3D(accentHex) {
    const g = new THREE.Group();
    const lockMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 0.9,
      roughness: 0.3,
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.68, 0.32), lockMat);
    g.add(body);
    const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.075, 10, 24, Math.PI), lockMat);
    shackle.position.y = 0.34;
    g.add(shackle);
    const aura = new THREE.Mesh(
      new THREE.SphereGeometry(0.76, 12, 12),
      new THREE.MeshBasicMaterial({ color: accentHex, wireframe: true, transparent: true, opacity: 0.25 })
    );
    g.add(aura);
    return g;
  }
  setPaused(paused) {
    this.isPaused = paused;
    if (!paused) this.onResize();
  }
  focusOnFloor(floorIndex, zoomed = true) {
    const targetY = floorIndex * this.floorSpacing + 1.1;
    this.targetLook.set(0, targetY, 0);
    this.targetCabinY = floorIndex * this.floorSpacing + 0.95;
    this.targetZoom = zoomed ? 1.18 : 1.0;
    const hex = DATA.floors[floorIndex].accentHex;
    this.cabinMat.color.setHex(hex);
    this.cabinMat.emissive.setHex(hex);
  }
  resetOverview() {
    this.targetSpherical = { radius: 27, theta: Math.PI / 4, phi: Math.PI / 3.05 };
    this.targetLook.set(0, 3.3, 0);
    this.targetZoom = 1.0;
  }
  markFloorSolved(floorIndex) {
    const item = this.floorItems[floorIndex];
    if (!item) return;
    item.solved = true;
    if (item.animProgress === 0) item.animProgress = 0.02;
  }
  resetAllVisuals() {
    this.floorItems.forEach((v) => {
      v.solved = false;
      v.animProgress = 0;
      v.padlock.visible = true;
      v.padlock.scale.set(1, 1, 1);
      v.pointLight.intensity = 0.08;
      v.slabMat.color.setHex(0x101724);
      v.wallMat.color.setHex(0x0c111c);
      v.rimMat.color.setHex(0x1e293b);
      v.pedMat.color.setHex(0x111827);
      v.holoAssemblies.forEach((a) => {
        a.materials[0].emissiveIntensity = 0.04;
        a.materials[1].opacity = 0.04;
      });
    });
    this.focusOnFloor(0, true);
  }
  bindEvents() {
    const dom = this.renderer.domElement;
    const onStart = (x, y) => {
      if (this.isPaused) return;
      this.isDragging = true;
      this.dragDistance = 0;
      this.lastPointer = { x, y };
    };
    const onMove = (x, y) => {
      if (!this.isDragging || this.isPaused) return;
      const dx = x - this.lastPointer.x;
      const dy = y - this.lastPointer.y;
      this.dragDistance += Math.hypot(dx, dy);
      this.lastPointer = { x, y };
      this.targetSpherical.theta -= dx * 0.0075;
      this.targetSpherical.phi = Math.max(
        0.35,
        Math.min(Math.PI / 2.15, this.targetSpherical.phi - dy * 0.0065)
      );
    };
    const onEnd = (x, y) => {
      if (this.isPaused) return;
      const isClick = this.isDragging && this.dragDistance < 6;
      this.isDragging = false;
      if (isClick) this.handleRaycast(x, y);
    };
    dom.addEventListener('mousedown', (e) => onStart(e.clientX, e.clientY));
    window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
    window.addEventListener('mouseup', (e) => onEnd(e.clientX, e.clientY));
    dom.addEventListener(
      'wheel',
      (e) => {
        if (this.isPaused) return;
        e.preventDefault();
        this.targetZoom = Math.max(0.78, Math.min(1.85, this.targetZoom - e.deltaY * 0.0008));
      },
      { passive: false }
    );
    dom.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) onStart(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    dom.addEventListener('touchmove', (e) => {
      if (e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    dom.addEventListener('touchend', (e) => {
      if (e.changedTouches.length === 1) onEnd(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    });
    window.addEventListener('resize', () => this.onResize());
  }
  handleRaycast(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.clickableMeshes, false);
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
    if (this.isPaused) return;
    this.spherical.theta += (this.targetSpherical.theta - this.spherical.theta) * 0.1;
    this.spherical.phi += (this.targetSpherical.phi - this.spherical.phi) * 0.1;
    this.lookTarget.lerp(this.targetLook, 0.11);
    this.zoom += (this.targetZoom - this.zoom) * 0.1;
    this.cabin.position.y += (this.targetCabinY - this.cabin.position.y) * 0.12;
    if (Math.abs(this.camera.zoom - this.zoom) > 0.0005) {
      this.camera.zoom = this.zoom;
      this.camera.updateProjectionMatrix();
    }
    const sinPhi = Math.sin(this.spherical.phi);
    this.camera.position.set(
      this.lookTarget.x + this.spherical.radius * sinPhi * Math.sin(this.spherical.theta),
      this.lookTarget.y + this.spherical.radius * Math.cos(this.spherical.phi),
      this.lookTarget.z + this.spherical.radius * sinPhi * Math.cos(this.spherical.theta)
    );
    this.camera.lookAt(this.lookTarget);
    this.buildingGroup.position.y = Math.sin(elapsed * 1.1) * 0.05;
    this.floorItems.forEach((v, idx) => {
      v.holoAssemblies.forEach((a, mIdx) => {
        a.root.rotation.y += delta * (0.65 + mIdx * 0.25);
        a.root.position.y = 1.12 + Math.sin(elapsed * 2.2 + idx + mIdx) * 0.05;
      });
      if (!v.solved) {
        v.padlock.rotation.y = elapsed * 1.4 + idx;
        v.padlock.position.y = 1.25 + Math.sin(elapsed * 2.5 + idx) * 0.07;
      } else if (v.animProgress < 1) {
        v.animProgress = Math.min(1, v.animProgress + delta * 1.15);
        const t = v.animProgress;
        v.pointLight.intensity = 0.08 + t * 1.95;
        v.slabMat.color.lerpColors(new THREE.Color(0x101724), new THREE.Color(0x1e293b), t);
        v.wallMat.color.lerpColors(new THREE.Color(0x0c111c), new THREE.Color(0x1e293b), t);
        v.rimMat.color.lerpColors(new THREE.Color(0x1e293b), v.themeColor, t);
        v.pedMat.color.lerpColors(new THREE.Color(0x111827), new THREE.Color(0x334155), t);
        v.holoAssemblies.forEach((a) => {
          a.materials[0].emissiveIntensity = 0.04 + t * 0.85;
          a.materials[1].opacity = 0.04 + t * 0.32;
        });
        if (v.padlock.visible) {
          const s = Math.max(0.001, (1 - t) * (1 + Math.sin(t * Math.PI) * 0.3));
          v.padlock.scale.set(s, s, s);
          v.padlock.position.y = 1.25 + t * 1.1;
          v.padlock.rotation.y += delta * 9;
          if (t >= 0.98) v.padlock.visible = false;
        }
      }
    });
    this.renderer.render(this.scene, this.camera);
  }
}
/**
 * 5. SCENE_INTERIOR — VUE 3 : GALERIE INTÉRIEURE 3D EN COUPE ISOMÉTRIQUE
 * Continuité visuelle totale avec le Diorama extérieur (#0B0F17, murs #101724,
 * néons décennaux, 3 piédestaux alignés cliquables + particules flottantes).
 */
class SCENE_INTERIOR {
  constructor(mountEl, onPedestalSelected) {
    this.mountEl = mountEl;
    this.onPedestalSelected = onPedestalSelected;
    this.isPaused = true;
    this.activeFloorIndex = 0;
    this.hoveredIndex = -1;
    this.selectedIndex = -1;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b0f17);
    this.scene.fog = new THREE.FogExp2(0x0b0f17, 0.02);
    this.frustumSize = 9.2;
    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.OrthographicCamera(
      (-this.frustumSize * aspect) / 2,
      (this.frustumSize * aspect) / 2,
      this.frustumSize / 2,
      -this.frustumSize / 2,
      0.1,
      100
    );
    this.spherical = { radius: 22, theta: Math.PI / 4, phi: Math.PI / 3.1 };
    this.targetSpherical = { ...this.spherical };
    this.lookTarget = new THREE.Vector3(0, 1.15, 0);
    this.targetLook = new THREE.Vector3(0, 1.15, 0);
    this.zoom = 1.05;
    this.targetZoom = 1.05;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.mountEl.appendChild(this.renderer.domElement);
    this.roomGroup = new THREE.Group();
    this.scene.add(this.roomGroup);
    this.pedestals = []; // { index, assembly, ringMat, spotLight, hitMeshes }
    this.hitMeshes = [];
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.isDragging = false;
    this.dragDistance = 0;
    this.lastPointer = { x: 0, y: 0 };
    this.clock = new THREE.Clock();
    this.setupRoomArchitecture();
    this.setupFloatingParticles();
    this.bindEvents();
  }
  setupRoomArchitecture() {
    const grid = new THREE.GridHelper(24, 24, 0x1e293b, 0x111827);
    grid.position.y = -0.25;
    this.scene.add(grid);
    const hemi = new THREE.HemisphereLight(0xcbd5e1, 0x0b0f17, 0.8);
    this.scene.add(hemi);
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.85);
    dirLight.position.set(10, 18, 12);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    this.scene.add(dirLight);
    // Sol de la galerie en coupe isométrique (8.4 × 5.6)
    const roomW = 8.6;
    const roomD = 5.6;
    const wallH = 3.2;
    const floorSlab = new THREE.Mesh(
      new THREE.BoxGeometry(roomW, 0.28, roomD),
      new THREE.MeshStandardMaterial({ color: 0x101724, roughness: 0.42, metalness: 0.55 })
    );
    floorSlab.position.y = 0;
    floorSlab.receiveShadow = true;
    this.roomGroup.add(floorSlab);
    // Murs arrière et latéral gauche en coupe (mêmes matériaux que le Diorama extérieur)
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x141d2e,
      roughness: 0.58,
      metalness: 0.35,
    });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(roomW, wallH, 0.24), wallMat);
    backWall.position.set(0, wallH / 2, -roomD / 2 + 0.12);
    backWall.receiveShadow = true;
    this.roomGroup.add(backWall);
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, wallH, roomD), wallMat);
    leftWall.position.set(-roomW / 2 + 0.12, wallH / 2, 0);
    leftWall.receiveShadow = true;
    this.roomGroup.add(leftWall);
    // Liseré néon de salle & lumière d'ambiance dynamique par étage
    this.neonEdgeMat = new THREE.LineBasicMaterial({ color: 0x06b6d4 });
    const neonEdge = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(roomW + 0.04, 0.3, roomD + 0.04)),
      this.neonEdgeMat
    );
    this.roomGroup.add(neonEdge);
    // Bandeau lumineux mural au fond de la galerie
    this.wallStripMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });
    const wallStrip = new THREE.Mesh(new THREE.BoxGeometry(roomW - 0.8, 0.08, 0.06), this.wallStripMat);
    wallStrip.position.set(0.1, 2.55, -roomD / 2 + 0.26);
    this.roomGroup.add(wallStrip);
    this.roomAmbientLight = new THREE.PointLight(0x06b6d4, 1.5, 16);
    this.roomAmbientLight.position.set(0, 2.8, 0.5);
    this.roomGroup.add(this.roomAmbientLight);
    // Conteneur dynamique pour les 3 piédestaux de l'étage actif
    this.exhibitsContainer = new THREE.Group();
    this.roomGroup.add(this.exhibitsContainer);
  }
  setupFloatingParticles() {
    const count = 48;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 7.5;
      positions[i * 3 + 1] = 0.4 + Math.random() * 2.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4.5;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.particleMat = new THREE.PointsMaterial({
      color: 0x06b6d4,
      size: 0.08,
      transparent: true,
      opacity: 0.65,
    });
    this.particles = new THREE.Points(geo, this.particleMat);
    this.roomGroup.add(this.particles);
  }
  loadFloorGallery(floorIndex) {
    this.activeFloorIndex = floorIndex;
    this.hoveredIndex = -1;
    this.selectedIndex = -1;
    const floorCfg = DATA.floors[floorIndex];
    const hex = floorCfg.accentHex;
    this.neonEdgeMat.color.setHex(hex);
    this.wallStripMat.color.setHex(hex);
    this.roomAmbientLight.color.setHex(hex);
    this.particleMat.color.setHex(hex);
    // Nettoyer les anciens piédestaux
    while (this.exhibitsContainer.children.length > 0) {
      this.exhibitsContainer.remove(this.exhibitsContainer.children[0]);
    }
    this.pedestals = [];
    this.hitMeshes = [];
    // Aligner les 3 piédestaux d'exposition dans la galerie
    const xOffsets = [-2.55, 0, 2.55];
    floorCfg.exhibits.forEach((ex, idx) => {
      const xPos = xOffsets[idx];
      const zPos = 0.25;
      const pedGroup = new THREE.Group();
      pedGroup.position.set(xPos, 0.14, zPos);
      // Socle cylindrique / octogonal sombre
      const baseMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.35,
        metalness: 0.7,
      });
      const baseMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, 0.85, 8), baseMat);
      baseMesh.position.y = 0.425;
      baseMesh.castShadow = true;
      baseMesh.receiveShadow = true;
      baseMesh.userData = { pedestalIndex: idx };
      pedGroup.add(baseMesh);
      this.hitMeshes.push(baseMesh);
      // Anneau lumineux au sommet du piédestal
      const ringMat = new THREE.MeshBasicMaterial({ color: hex });
      const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.03, 10, 32), ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      ringMesh.position.y = 0.86;
      pedGroup.add(ringMesh);
      // Zone de clic invisible englobant l'artefact pour une sélection facile au clic ou tactile
      const hitZone = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 0.85, 2.1, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitZone.position.y = 1.15;
      hitZone.userData = { pedestalIndex: idx };
      pedGroup.add(hitZone);
      this.hitMeshes.push(hitZone);
      // Artefact 3D animé en grand format au-dessus du socle
      const assembly = createArtifact3DAssembly(ex.artifactShape, hex, true, 1.35);
      assembly.root.position.y = 1.55;
      pedGroup.add(assembly.root);
      // Projecteur dédié au-dessus de chaque pièce
      const spot = new THREE.PointLight(hex, 1.4, 5.5);
      spot.position.set(0, 2.45, 0.3);
      pedGroup.add(spot);
      this.exhibitsContainer.add(pedGroup);
      this.pedestals.push({
        index: idx,
        xPos,
        assembly,
        ringMat,
        spot,
      });
    });
    this.resetCamera();
  }
  focusPedestal(pedestalIndex) {
    this.selectedIndex = pedestalIndex;
    const p = this.pedestals[pedestalIndex];
    if (!p) return;
    this.targetLook.set(p.xPos * 0.65, 1.25, 0.15);
    this.targetZoom = 1.26;
  }
  resetCamera() {
    this.selectedIndex = -1;
    this.targetSpherical = { radius: 22, theta: Math.PI / 4, phi: Math.PI / 3.1 };
    this.targetLook.set(0, 1.15, 0);
    this.targetZoom = 1.05;
  }
  setPaused(paused) {
    this.isPaused = paused;
    if (!paused) this.onResize();
  }
  bindEvents() {
    const dom = this.renderer.domElement;
    const onStart = (x, y) => {
      if (this.isPaused) return;
      this.isDragging = true;
      this.dragDistance = 0;
      this.lastPointer = { x, y };
    };
    const onMove = (x, y) => {
      if (this.isPaused) return;
      if (this.isDragging) {
        const dx = x - this.lastPointer.x;
        const dy = y - this.lastPointer.y;
        this.dragDistance += Math.hypot(dx, dy);
        this.lastPointer = { x, y };
        this.targetSpherical.theta -= dx * 0.0075;
        this.targetSpherical.phi = Math.max(
          0.38,
          Math.min(Math.PI / 2.2, this.targetSpherical.phi - dy * 0.0065)
        );
      } else {
        // Survol raycast pour curseur pointer & mise en évidence du piédestal
        const hitIdx = this.raycastPedestal(x, y);
        this.hoveredIndex = hitIdx;
        dom.style.cursor = hitIdx !== -1 ? 'pointer' : 'grab';
      }
    };
    const onEnd = (x, y) => {
      if (this.isPaused) return;
      const isClick = this.isDragging && this.dragDistance < 6;
      this.isDragging = false;
      if (isClick) {
        const hitIdx = this.raycastPedestal(x, y);
        if (hitIdx !== -1) {
          this.onPedestalSelected(hitIdx);
        }
      }
    };
    dom.addEventListener('mousedown', (e) => onStart(e.clientX, e.clientY));
    window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
    window.addEventListener('mouseup', (e) => onEnd(e.clientX, e.clientY));
    dom.addEventListener(
      'wheel',
      (e) => {
        if (this.isPaused) return;
        e.preventDefault();
        this.targetZoom = Math.max(0.8, Math.min(1.85, this.targetZoom - e.deltaY * 0.0008));
      },
      { passive: false }
    );
    dom.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) onStart(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    dom.addEventListener('touchmove', (e) => {
      if (e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    dom.addEventListener('touchend', (e) => {
      if (e.changedTouches.length === 1) onEnd(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    });
    window.addEventListener('resize', () => this.onResize());
  }
  raycastPedestal(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.hitMeshes, false);
    if (hits.length > 0 && typeof hits[0].object.userData.pedestalIndex === 'number') {
      return hits[0].object.userData.pedestalIndex;
    }
    return -1;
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
    if (this.isPaused) return;
    this.spherical.theta += (this.targetSpherical.theta - this.spherical.theta) * 0.1;
    this.spherical.phi += (this.targetSpherical.phi - this.spherical.phi) * 0.1;
    this.lookTarget.lerp(this.targetLook, 0.11);
    this.zoom += (this.targetZoom - this.zoom) * 0.1;
    if (Math.abs(this.camera.zoom - this.zoom) > 0.0005) {
      this.camera.zoom = this.zoom;
      this.camera.updateProjectionMatrix();
    }
    const sinPhi = Math.sin(this.spherical.phi);
    this.camera.position.set(
      this.lookTarget.x + this.spherical.radius * sinPhi * Math.sin(this.spherical.theta),
      this.lookTarget.y + this.spherical.radius * Math.cos(this.spherical.phi),
      this.lookTarget.z + this.spherical.radius * sinPhi * Math.cos(this.spherical.theta)
    );
    this.camera.lookAt(this.lookTarget);
    // Rotation lente des particules atmosphériques
    if (this.particles) {
      this.particles.rotation.y = elapsed * 0.06;
    }
    // Animation des 3 artefacts sur leurs piédestaux
    this.pedestals.forEach((p, idx) => {
      const isHighlighted = this.hoveredIndex === idx || this.selectedIndex === idx;
      const speed = isHighlighted ? 1.55 : 0.7;
      p.assembly.root.rotation.y += delta * speed;
      p.assembly.root.position.y = 1.55 + Math.sin(elapsed * 2.1 + idx * 1.4) * 0.07;
      const targetScale = isHighlighted ? 1.52 : 1.35;
      const curScale = p.assembly.root.scale.x;
      p.assembly.root.scale.setScalar(curScale + (targetScale - curScale) * 0.14);
      p.spot.intensity = isHighlighted ? 2.4 : 1.35;
      p.ringMat.color.setHex(isHighlighted ? 0xffffff : DATA.floors[this.activeFloorIndex].accentHex);
    });
    this.renderer.render(this.scene, this.camera);
  }
}
/**
 * HELPER SVG TECHNIQUE ANIMÉ EN CSS (POUR LES FICHES D'ARCHIVE VUE 2)
 */
function renderTechnicalSvg(type) {
  const library = {
    phone: `
      <svg viewBox="0 0 160 120" class="w-44 h-32" fill="none" stroke-width="2.2">
        <rect x="52" y="10" width="56" height="100" rx="8" stroke="#FACC15" />
        <rect x="58" y="20" width="44" height="76" stroke="#38BDF8" />
        <circle cx="80" cy="58" r="14" class="svg-pulse" stroke="#FACC15" />
        <circle cx="80" cy="58" r="24" class="svg-dash-flow" stroke="#38BDF8" />
        <circle cx="80" cy="103" r="3" fill="#FACC15" />
      </svg>`,
    dna: `
      <svg viewBox="0 0 160 120" class="w-44 h-32" fill="none" stroke-width="2.4">
        <path d="M40 15 C 65 45, 95 45, 120 15" stroke="#FACC15" class="svg-dash-flow" />
        <path d="M40 105 C 65 75, 95 75, 120 105" stroke="#38BDF8" class="svg-dash-flow" />
        <path d="M40 60 C 65 25, 95 95, 120 60" stroke="#22C55E" />
        <line x1="55" y1="35" x2="55" y2="85" stroke="#F4F1EA" stroke-dasharray="3 3" />
        <line x1="80" y1="42" x2="80" y2="78" stroke="#FACC15" />
        <line x1="105" y1="35" x2="105" y2="85" stroke="#F4F1EA" stroke-dasharray="3 3" />
        <circle cx="80" cy="60" r="8" stroke="#EF4444" class="svg-pulse" />
      </svg>`,
    rocket: `
      <svg viewBox="0 0 160 120" class="w-44 h-32" fill="none" stroke-width="2.2">
        <g class="svg-spin-slow">
          <circle cx="80" cy="60" r="45" stroke="#38BDF8" stroke-opacity="0.3" stroke-dasharray="6 6" />
        </g>
        <path d="M80 18 C 94 36, 94 68, 88 86 L 72 86 C 66 68, 66 36, 80 18 Z" stroke="#FACC15" fill="#1E293B" />
        <path d="M72 74 L 58 90 L 72 86 Z" stroke="#38BDF8" />
        <path d="M88 74 L 102 90 L 88 86 Z" stroke="#38BDF8" />
        <polygon points="75,86 80,106 85,86" stroke="#EF4444" fill="#EF4444" fill-opacity="0.4" class="svg-pulse" />
      </svg>`,
    satellite: `
      <svg viewBox="0 0 160 120" class="w-44 h-32" fill="none" stroke-width="2.2">
        <g class="svg-spin-slow">
          <circle cx="80" cy="60" r="44" stroke="#38BDF8" stroke-opacity="0.35" stroke-dasharray="6 6" />
          <circle cx="124" cy="60" r="4" fill="#FACC15" />
        </g>
        <rect x="66" y="46" width="28" height="28" stroke="#FACC15" fill="#1E293B" />
        <rect x="26" y="51" width="36" height="18" stroke="#38BDF8" />
        <rect x="98" y="51" width="36" height="18" stroke="#38BDF8" />
        <line x1="44" y1="51" x2="44" y2="69" stroke="#38BDF8" />
        <line x1="116" y1="51" x2="116" y2="69" stroke="#38BDF8" />
      </svg>`,
    chip: `
      <svg viewBox="0 0 160 120" class="w-44 h-32" fill="none" stroke-width="2.2">
        <rect x="50" y="30" width="60" height="60" rx="4" stroke="#FACC15" />
        <rect x="62" y="42" width="36" height="36" stroke="#38BDF8" class="svg-pulse" />
        <path d="M32 45H50M32 60H50M32 75H50M110 45H128M110 60H128M110 75H128" stroke="#F4F1EA" class="svg-dash-flow" />
        <path d="M65 14V30M80 14V30M95 14V30M65 90V106M80 90V106M95 90V106" stroke="#22C55E" />
      </svg>`,
    leaf: `
      <svg viewBox="0 0 160 120" class="w-44 h-32" fill="none" stroke-width="2.4">
        <path d="M45 92 C 45 42, 85 24, 122 24 C 122 68, 96 96, 45 92 Z" stroke="#22C55E" />
        <path d="M42 96 L 106 38" stroke="#FACC15" class="svg-dash-flow" />
        <circle cx="84" cy="60" r="28" stroke="#38BDF8" stroke-opacity="0.4" class="svg-spin-slow" stroke-dasharray="5 5" />
      </svg>`,
    bolt: `
      <svg viewBox="0 0 160 120" class="w-44 h-32" fill="none" stroke-width="2.4">
        <circle cx="80" cy="60" r="42" stroke="#FACC15" stroke-opacity="0.4" class="svg-spin-slow" stroke-dasharray="10 6" />
        <polygon points="86,20 56,64 78,64 72,100 104,54 82,54" stroke="#FACC15" fill="#FACC15" fill-opacity="0.2" class="svg-pulse" />
      </svg>`,
  };
  return library[type] || library.chip;
}
/**
 * 6. UI_CONTROLLER — ORCHESTRATION DES 3 VUES STRICTEMENT DISSOCIÉES
 */
const UI_CONTROLLER = {
  state: {
    activeView: 'SAS', // 'SAS' | 'VIEW1_EXTERIOR' | 'VIEW2_ARCHIVES' | 'VIEW3_INTERIOR'
    sasIndex: 0,
    selectedSasOption: '',
    selectedFloorIndex: 0,
    // Par défaut l'Étage 01 est accessible en Archives 2D, et chaque étage devient
    // "solved" (visitable en Galerie 3D) dès que son code 4 chiffres est validé.
    unlocked2DFloors: [true, false, false, false],
    solvedFloors: [false, false, false, false],
    solvedExhibits: {},
    keypadDigits: [],
    openExhibitId: null,
    selectedPedestalIndex: -1,
    startTimestamp: null,
    endTimestamp: null,
  },
  exterior3D: null,
  interior3D: null,
  init() {
    this.exterior3D = new SCENE_EXTERIOR(
      document.getElementById('three-exterior-mount'),
      (clickedFloorIdx) => {
        SOUND_FX.playClick(600);
        this.selectExteriorFloor(clickedFloorIdx);
      }
    );
    this.interior3D = new SCENE_INTERIOR(
      document.getElementById('three-interior-mount'),
      (pedestalIdx) => {
        SOUND_FX.playClick(680);
        this.selectGalleryPedestal(pedestalIdx);
      }
    );
    this.renderSasScreen();
    this.render2DKeypad();
  },
  toggleSound() {
    SOUND_FX.enabled = !SOUND_FX.enabled;
    const label = SOUND_FX.enabled ? 'SON : ON' : 'SON : OFF';
    const btnSas = document.getElementById('btn-sound-sas');
    const btnExt = document.getElementById('btn-sound-ext');
    if (btnSas) btnSas.textContent = label;
    if (btnExt) btnExt.textContent = label;
    if (SOUND_FX.enabled) SOUND_FX.playClick(660);
  },
  /**
   * Bascule exclusive entre les vues : garantit qu'aucune vue n'est superposée à une autre.
   */
  setActiveView(viewName) {
    this.state.activeView = viewName;
    const sasEl = document.getElementById('screen-sas-gate');
    const extEl = document.getElementById('screen-3d-exterior');
    const archEl = document.getElementById('screen-2d-archives');
    const intEl = document.getElementById('screen-3d-interior');
    sasEl.classList.add('hidden');
    extEl.classList.add('hidden');
    archEl.classList.add('hidden');
    intEl.classList.add('hidden');
    this.exterior3D.setPaused(true);
    this.interior3D.setPaused(true);
    if (viewName === 'SAS') {
      sasEl.classList.remove('hidden');
      this.renderSasScreen();
    } else if (viewName === 'VIEW1_EXTERIOR') {
      extEl.classList.remove('hidden');
      this.exterior3D.setPaused(false);
      this.exterior3D.focusOnFloor(this.state.selectedFloorIndex, true);
      this.renderExteriorHud();
    } else if (viewName === 'VIEW2_ARCHIVES') {
      archEl.classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      this.renderArchives2DView();
    } else if (viewName === 'VIEW3_INTERIOR') {
      intEl.classList.remove('hidden');
      this.interior3D.setPaused(false);
      this.interior3D.loadFloorGallery(this.state.selectedFloorIndex);
      this.renderInteriorGalleryHud();
    }
  },
  // =========================================================================
  // ÉCRAN 0 : SAS INVERSÉ "TO IA OR NOT TO BE"
  // =========================================================================
  renderSasScreen() {
    const challenge = DATA.sasChallenges[this.state.sasIndex];
    document.getElementById('sas-challenge-tag').textContent = challenge.tag;
    document.getElementById('sas-prompt-text').textContent = challenge.prompt;
    const grid = document.getElementById('sas-options-grid');
    grid.innerHTML = '';
    challenge.options.forEach((opt) => {
      const isSelected = this.state.selectedSasOption === opt.value;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `p-3.5 text-left font-mono text-xs sm:text-sm font-bold border-2 border-black rounded-lg transition cursor-pointer flex items-start justify-between gap-2 ${
        isSelected
          ? 'bg-black text-sun shadow-brutalSm'
          : 'bg-paper text-black hover:bg-sun/40'
      }`;
      btn.innerHTML = `
        <span class="leading-snug">${opt.label}</span>
        <span class="shrink-0 px-1.5 py-0.5 text-[10px] border border-current">${isSelected ? 'ACTIF' : 'OPTER'}</span>
      `;
      btn.addEventListener('click', () => {
        SOUND_FX.playClick(520);
        this.state.selectedSasOption = opt.value;
        document.getElementById('sas-code-input').value = opt.value;
        this.renderSasScreen();
      });
      grid.appendChild(btn);
    });
  },
  nextSasChallenge() {
    SOUND_FX.playClick(480);
    this.state.sasIndex = (this.state.sasIndex + 1) % DATA.sasChallenges.length;
    this.state.selectedSasOption = '';
    document.getElementById('sas-code-input').value = '';
    document.getElementById('sas-feedback-banner').classList.add('hidden');
    this.renderSasScreen();
  },
  async verifySasCaptcha() {
    const inputVal =
      document.getElementById('sas-code-input').value.trim() || this.state.selectedSasOption;
    const fb = document.getElementById('sas-feedback-banner');
    if (!inputVal) {
      SOUND_FX.playError();
      fb.classList.remove('hidden');
      fb.className = 'mt-4 p-3 font-mono text-xs sm:text-sm font-bold border-2 border-black rounded bg-sun text-black';
      fb.textContent = 'Sélectionnez une option ou saisissez une valeur avant validation.';
      return;
    }
    const challenge = DATA.sasChallenges[this.state.sasIndex];
    const res = await API.verifyCaptcha(challenge.id, inputVal);
    fb.classList.remove('hidden');
    if (res.valid) {
      SOUND_FX.playUnlockChime();
      fb.className = 'mt-4 p-3 font-mono text-xs sm:text-sm font-bold border-2 border-black rounded bg-emerald-200 text-black';
      fb.textContent = res.message;
      setTimeout(() => this.enterMuseumFromSas(), 360);
    } else {
      SOUND_FX.playError();
      fb.className = 'mt-4 p-3 font-mono text-xs sm:text-sm font-bold border-2 border-black rounded bg-coral text-white';
      fb.textContent = res.message;
      const panel = document.getElementById('sas-challenge-panel');
      panel.classList.remove('animate-shake');
      void panel.offsetWidth;
      panel.classList.add('animate-shake');
    }
  },
  bypassSasDemo() {
    SOUND_FX.playUnlockChime();
    this.enterMuseumFromSas();
  },
  enterMuseumFromSas() {
    if (!this.state.startTimestamp) this.state.startTimestamp = Date.now();
    this.state.selectedFloorIndex = 0;
    this.openExteriorDioramaView();
  },
  // =========================================================================
  // VUE 1 : DIORAMA 3D EXTÉRIEUR
  // =========================================================================
  openExteriorDioramaView() {
    this.setActiveView('VIEW1_EXTERIOR');
  },
  selectExteriorFloor(floorIndex) {
    this.state.selectedFloorIndex = floorIndex;
    this.exterior3D.focusOnFloor(floorIndex, true);
    this.renderExteriorHud();
  },
  recenterExteriorCamera() {
    SOUND_FX.playClick(500);
    this.exterior3D.resetOverview();
  },
  renderExteriorHud() {
    const solvedCount = this.state.solvedFloors.filter(Boolean).length;
    document.getElementById('ext-solved-counter').textContent = `${solvedCount}/4 RÉSOLUS`;
    const listEl = document.getElementById('ext-floor-buttons-list');
    listEl.innerHTML = '';
    // Affichage ascenseur de haut en bas (Étage 04 -> Étage 01)
    const reversed = [...DATA.floors].reverse();
    reversed.forEach((floor, revIdx) => {
      const idx = DATA.floors.length - 1 - revIdx;
      const isSolved = this.state.solvedFloors[idx];
      const isAccessible2D = this.state.unlocked2DFloors[idx];
      const isSelected = this.state.selectedFloorIndex === idx;
      const btn = document.createElement('button');
      btn.type = 'button';
      let borderClass = 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500';
      if (isSelected) {
        borderClass = 'border-cyan-400 bg-cyan-500/20 text-white shadow-[0_0_15px_rgba(6,182,212,0.3)]';
      }
      let statusBadge = '🔒 VERROUILLÉ';
      if (isSolved) statusBadge = '✦ GALERIE 3D';
      else if (isAccessible2D) statusBadge = '◈ ARCHIVES 2D';
      btn.className = `w-full px-3 py-2 text-left font-mono border-2 rounded-lg transition cursor-pointer ${borderClass}`;
      btn.innerHTML = `
        <div class="flex items-center justify-between text-[11px] font-bold uppercase">
          <span>ÉTAGE ${floor.number}</span>
          <span class="${isSolved ? 'text-emerald-400' : isAccessible2D ? 'text-amber-300' : 'text-slate-500'}">${statusBadge}</span>
        </div>
        <div class="text-xs font-bold mt-0.5 text-white">${floor.era}</div>
      `;
      btn.addEventListener('click', () => {
        SOUND_FX.playClick(580);
        this.selectExteriorFloor(idx);
      });
      listEl.appendChild(btn);
    });
    const curIdx = this.state.selectedFloorIndex;
    const curFloor = DATA.floors[curIdx];
    const isCurSolved = this.state.solvedFloors[curIdx];
    const isCurAccessible2D = this.state.unlocked2DFloors[curIdx];
    const statusLine = document.getElementById('ext-floor-status-line');
    const actionsBox = document.getElementById('ext-bottom-actions');
    if (isCurSolved) {
      statusLine.textContent = `${curFloor.shortLabel} — Galerie 3D débloquée et illuminée`;
      actionsBox.innerHTML = `
        <button
          type="button"
          onclick="UI_CONTROLLER.openArchives2DView(${curIdx})"
          class="px-4 py-3 architectural-glass text-amber-300 font-mono text-xs font-bold uppercase border-2 border-amber-400/50 hover:bg-amber-400/20 transition cursor-pointer rounded-xl"
        >
          Revoir les Archives 2D
        </button>
        <button
          type="button"
          onclick="UI_CONTROLLER.openInteriorGalleryView(${curIdx})"
          class="px-6 py-3 bg-cyan-400 text-slate-950 font-mono text-xs sm:text-sm font-extrabold uppercase tracking-wider border-2 border-white shadow-[0_0_20px_rgba(6,182,212,0.45)] hover:bg-white transition cursor-pointer rounded-xl"
        >
          VISITER LA GALERIE INTÉRIEURE 3D →
        </button>
      `;
    } else if (isCurAccessible2D) {
      statusLine.textContent = `${curFloor.shortLabel} — Archives prêtes à être déchiffrées`;
      actionsBox.innerHTML = `
        <button
          type="button"
          onclick="UI_CONTROLLER.openArchives2DView(${curIdx})"
          class="w-full sm:w-auto px-6 py-3.5 bg-sun text-black font-mono text-xs sm:text-sm font-extrabold uppercase tracking-wider border-4 border-black shadow-brutal hover:bg-white transition cursor-pointer rounded-xl"
        >
          ENTRER DANS L'ÉTAGE (ARCHIVES 2D) →
        </button>
      `;
    } else {
      const prevNum = `0${curIdx}`;
      statusLine.textContent = `${curFloor.shortLabel} — Accès bloqué tant que l'Étage ${prevNum} n'est pas résolu`;
      actionsBox.innerHTML = `
        <div class="px-5 py-3 bg-rose-950/90 text-rose-200 font-mono text-xs sm:text-sm font-bold uppercase border-2 border-rose-500/60 rounded-xl text-center">
          🔒 ÉTAGE VERROUILLÉ — COMPLÉTEZ D'ABORD L'ÉTAGE ${prevNum}
        </div>
      `;
    }
  },
  // =========================================================================
  // VUE 2 : NAVIGATEUR ARCHIVES NÉO-BRUTALISTE 2D
  // =========================================================================
  openArchives2DView(floorIndex) {
    if (!this.state.unlocked2DFloors[floorIndex]) return;
    SOUND_FX.playClick(620);
    this.state.selectedFloorIndex = floorIndex;
    this.state.keypadDigits = [];
    document.getElementById('int2d-keypad-feedback').classList.add('hidden');
    this.setActiveView('VIEW2_ARCHIVES');
  },
  renderArchives2DView() {
    const floor = DATA.floors[this.state.selectedFloorIndex];
    const isFloorSolved = this.state.solvedFloors[this.state.selectedFloorIndex];
    // Bouton direct vers la Galerie 3D si cet étage est déjà résolu
    const visit3DBtn = document.getElementById('btn-2d-visit-interior');
    if (isFloorSolved) {
      visit3DBtn.classList.remove('hidden');
    } else {
      visit3DBtn.classList.add('hidden');
    }
    // Barre d'adresse
    document.getElementById('browser-url-text').textContent =
      `musee://2046/${floor.slug}/archives-declassifiees`;
    // Onglets directs entre étages accessibles
    const tabsNav = document.getElementById('browser-tabs-nav');
    tabsNav.innerHTML = '';
    DATA.floors.forEach((f, idx) => {
      const accessible = this.state.unlocked2DFloors[idx];
      const active = this.state.selectedFloorIndex === idx;
      const solved = this.state.solvedFloors[idx];
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.disabled = !accessible;
      let cls = 'bg-zinc-200 text-zinc-500 border-black/40 cursor-not-allowed';
      if (active) cls = 'bg-black text-sun border-black shadow-brutalSm cursor-pointer';
      else if (accessible) cls = 'bg-white text-black border-black hover:bg-sun cursor-pointer';
      tab.className = `px-3 py-1 font-mono text-xs font-bold uppercase border-2 rounded transition ${cls}`;
      tab.textContent = `Étage ${f.number} ${solved ? '✦' : accessible ? '●' : '🔒'}`;
      tab.addEventListener('click', () => this.openArchives2DView(idx));
      tabsNav.appendChild(tab);
    });
    // En-tête de la salle
    document.getElementById('int2d-room-badge').textContent = `SALLE ${floor.number} // ${floor.era}`;
    const solvedOnFloor = floor.exhibits.filter((ex) => Boolean(this.state.solvedExhibits[ex.id])).length;
    document.getElementById('int2d-indices-badge').textContent =
      `INDICES EXTRAITS : ${solvedOnFloor} / ${floor.exhibits.length}`;
    document.getElementById('int2d-room-title').textContent = floor.bannerHeading;
    document.getElementById('int2d-curator-note').textContent = floor.curatorNote;
    // 3 cartes d'exposition cliquables
    const cardsGrid = document.getElementById('int2d-cards-grid');
    cardsGrid.innerHTML = '';
    floor.exhibits.forEach((ex) => {
      const isExSolved = Boolean(this.state.solvedExhibits[ex.id]);
      const card = document.createElement('article');
      card.className = `border-4 border-black shadow-brutal rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4 transition hover:-translate-y-0.5 cursor-pointer ${
        isExSolved ? 'bg-emerald-50' : 'bg-white hover:bg-sun/20'
      }`;
      card.innerHTML = `
        <div class="space-y-2.5">
          <div class="flex items-center justify-between gap-2 pb-2 border-b-2 border-black">
            <span class="px-2 py-0.5 bg-black text-white font-mono text-xs font-bold rounded">
              ${ex.year}
            </span>
            <span class="px-2 py-0.5 font-mono text-[11px] font-extrabold uppercase border-2 border-black rounded ${
              isExSolved ? 'bg-emeraldStamp text-white' : 'bg-sun text-black'
            }">
              ${isExSolved ? `CHIFFRE #${ex.digitSlot} = ${ex.digitValue}` : `CHIFFRE #${ex.digitSlot} : ?`}
            </span>
          </div>
          <div class="font-mono text-[11px] font-bold uppercase text-cobalt">
            ${ex.tag}
          </div>
          <h3 class="text-lg sm:text-xl font-bold uppercase leading-snug text-black">
            ${ex.title}
          </h3>
          <p class="text-xs sm:text-sm font-medium text-zinc-800 leading-relaxed">
            ${ex.summary}
          </p>
        </div>
        <div class="pt-3 border-t-2 border-black flex items-center justify-between font-mono text-xs font-extrabold uppercase">
          <span>${isExSolved ? 'Indice extrait ✓' : 'Ouvrir & résoudre'}</span>
          <span class="px-2 py-1 bg-black text-sun rounded">Inspecter →</span>
        </div>
      `;
      card.addEventListener('click', () => {
        SOUND_FX.playClick(640);
        this.openExhibitModal(ex.id);
      });
      cardsGrid.appendChild(card);
    });
    // Texte d'aide digicode
    document.getElementById('int2d-keypad-help').textContent = isFloorSolved
      ? `Salle déjà déverrouillée (Code ${floor.exitCode}). Vous pouvez entrer directement dans la Galerie 3D ou ressaisir le code.`
      : `Composez le code à 4 chiffres (3 chiffres extraits des cartes + [6]) pour ouvrir la Galerie Intérieure 3D de cet étage.`;
    this.update2DCodeDisplay();
  },
  render2DKeypad() {
    const grid = document.getElementById('int2d-keypad-grid');
    grid.innerHTML = '';
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
    keys.forEach((key) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = key;
      let style = 'bg-paper text-black hover:bg-sun';
      if (key === 'C') style = 'bg-coral text-white hover:bg-black';
      if (key === 'OK') style = 'bg-cobalt text-white hover:bg-emeraldStamp';
      btn.className = `py-2.5 font-mono text-sm font-extrabold border-2 border-black shadow-brutalSm active:translate-x-[1px] active:translate-y-[1px] transition cursor-pointer rounded-lg ${style}`;
      btn.addEventListener('click', () => this.handle2DKeypadPress(key));
      grid.appendChild(btn);
    });
  },
  handle2DKeypadPress(key) {
    if (key === 'C') {
      SOUND_FX.playClick(400);
      this.state.keypadDigits = [];
      this.update2DCodeDisplay();
    } else if (key === 'OK') {
      this.submit2DFloorCode();
    } else if (this.state.keypadDigits.length < 4) {
      SOUND_FX.playClick(560 + this.state.keypadDigits.length * 40);
      this.state.keypadDigits.push(key);
      this.update2DCodeDisplay();
    }
  },
  update2DCodeDisplay() {
    const slots = [0, 1, 2, 3].map((i) => this.state.keypadDigits[i] ?? '_');
    document.getElementById('int2d-code-display').textContent = slots.join(' ');
  },
  async submit2DFloorCode() {
    const fb = document.getElementById('int2d-keypad-feedback');
    const code = this.state.keypadDigits.join('');
    const floorIdx = this.state.selectedFloorIndex;
    const floor = DATA.floors[floorIdx];
    if (code.length < 4) {
      SOUND_FX.playError();
      fb.classList.remove('hidden');
      fb.className = 'mt-3 p-3 font-mono text-xs font-bold border-2 border-black rounded-lg bg-sun text-black';
      fb.textContent = 'Saisissez 4 chiffres avant d\'appuyer sur OK.';
      return;
    }
    const res = await API.unlockRoom(floor.id, code);
    fb.classList.remove('hidden');
    if (res.unlocked) {
      SOUND_FX.playUnlockChime();
      this.state.keypadDigits = [];
      this.update2DCodeDisplay();
      // Marque l'étage courant comme résolu (visitable en Galerie 3D)
      // et autorise l'accès aux archives 2D de l'étage suivant.
      this.state.solvedFloors[floorIdx] = true;
      this.exterior3D.markFloorSolved(floorIdx);
      const nextIdx = floorIdx + 1;
      if (nextIdx < DATA.floors.length) {
        this.state.unlocked2DFloors[nextIdx] = true;
      } else if (!this.state.endTimestamp) {
        this.state.endTimestamp = Date.now();
      }
      fb.className = 'mt-3 p-3 font-mono text-xs font-bold border-2 border-black rounded-lg bg-emerald-200 text-black';
      fb.textContent = res.message;
      // Transition immédiate vers la VUE 3 (Galerie Intérieure 3D de cet étage) !
      setTimeout(() => {
        this.openInteriorGalleryView(floorIdx);
      }, 420);
    } else {
      SOUND_FX.playError();
      this.state.keypadDigits = [];
      this.update2DCodeDisplay();
      fb.className = 'mt-3 p-3 font-mono text-xs font-bold border-2 border-black rounded-lg bg-coral text-white';
      fb.textContent = res.message;
      const panel = document.getElementById('int2d-keypad-panel');
      panel.classList.remove('animate-shake');
      void panel.offsetWidth;
      panel.classList.add('animate-shake');
    }
  },
  // =========================================================================
  // VUE 3 : GALERIE INTÉRIEURE 3D DE L'ÉTAGE (CONTINUITÉ DIORAMA)
  // =========================================================================
  openInteriorGalleryView(floorIndex) {
    if (!this.state.solvedFloors[floorIndex]) return;
    this.state.selectedFloorIndex = floorIndex;
    this.state.selectedPedestalIndex = -1;
    this.setActiveView('VIEW3_INTERIOR');
  },
  renderInteriorGalleryHud() {
    const floorIdx = this.state.selectedFloorIndex;
    const floor = DATA.floors[floorIdx];
    // En-tête aux couleurs néon de la décennie
    const headerCard = document.getElementById('gal3d-header-card');
    headerCard.className = `pointer-events-auto architectural-glass border-2 ${floor.accentCssBorder} shadow-2xl px-4 py-3 rounded-xl text-white`;
    document.getElementById('gal3d-badge').textContent =
      `ÉTAGE ${floor.number} DÉVERROUILLÉ • VISITE DE LA GALERIE 3D`;
    document.getElementById('gal3d-title').textContent =
      `${floor.shortLabel} — ${floor.themeName}`;
    // Ferme la plaque muséographique tant qu'aucun piédestal n'est sélectionné
    document.getElementById('gal3d-plaque-card').classList.add('hidden');
    // 3 boutons d'accès rapide aux piédestaux de l'étage
    const pillsBox = document.getElementById('gal3d-pedestal-pills');
    pillsBox.innerHTML = '';
    floor.exhibits.forEach((ex, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `px-3.5 py-2 architectural-glass text-white font-mono text-xs font-bold border ${floor.accentCssBorder} hover:bg-white/15 transition cursor-pointer rounded-xl flex items-center gap-2`;
      btn.innerHTML = `
        <span class="${floor.accentCssText}">0${idx + 1}.</span>
        <span>${ex.year} — ${ex.title}</span>
      `;
      btn.addEventListener('click', () => {
        SOUND_FX.playClick(680);
        this.selectGalleryPedestal(idx);
      });
      pillsBox.appendChild(btn);
    });
    // Bouton d'action suivant : Monter à l'étage suivant (Vue 2) ou Synthèse Finale 2046
    const nextBox = document.getElementById('gal3d-next-step-box');
    const nextIdx = floorIdx + 1;
    if (nextIdx < DATA.floors.length) {
      const nextFloor = DATA.floors[nextIdx];
      const isNextAlreadySolved = this.state.solvedFloors[nextIdx];
      nextBox.innerHTML = `
        <button
          type="button"
          onclick="${
            isNextAlreadySolved
              ? `UI_CONTROLLER.openInteriorGalleryView(${nextIdx})`
              : `UI_CONTROLLER.openArchives2DView(${nextIdx})`
          }"
          class="w-full sm:w-auto px-6 py-3.5 bg-sun text-black font-mono text-xs sm:text-sm font-extrabold uppercase tracking-wider border-4 border-black shadow-brutal hover:bg-white transition cursor-pointer rounded-xl"
        >
          MONTER À L'ÉTAGE ${nextFloor.number} (${nextFloor.era}) →
        </button>
      `;
    } else {
      nextBox.innerHTML = `
        <button
          type="button"
          onclick="UI_CONTROLLER.openFinalCeremonyModal()"
          class="w-full sm:w-auto px-6 py-3.5 bg-fuchsia-500 text-white font-mono text-xs sm:text-sm font-extrabold uppercase tracking-wider border-2 border-white shadow-[0_0_24px_rgba(217,70,239,0.55)] hover:bg-white hover:text-black transition cursor-pointer rounded-xl"
        >
          ✦ VOIR LA SYNTHÈSE FINALE 2006–2046 →
        </button>
      `;
    }
  },
  selectGalleryPedestal(pedestalIndex) {
    const floor = DATA.floors[this.state.selectedFloorIndex];
    const exhibit = floor.exhibits[pedestalIndex];
    if (!exhibit) return;
    this.state.selectedPedestalIndex = pedestalIndex;
    this.interior3D.focusPedestal(pedestalIndex);
    const plaque = document.getElementById('gal3d-plaque-card');
    plaque.className = `pointer-events-auto architectural-glass border-2 ${floor.accentCssBorder} shadow-2xl rounded-2xl p-4 sm:p-5 w-full max-w-md text-white animate-screen-in`;
    const yearBadge = document.getElementById('plaque-year-badge');
    yearBadge.textContent = `${exhibit.year} • PIÉDESTAL 0${pedestalIndex + 1}`;
    yearBadge.className = `px-2.5 py-0.5 bg-white/10 ${floor.accentCssText} border ${floor.accentCssBorder} font-mono text-xs font-bold rounded`;
    const tagEl = document.getElementById('plaque-tag');
    tagEl.textContent = exhibit.tag;
    tagEl.className = `font-mono text-[11px] font-bold uppercase ${floor.accentCssText} mb-1`;
    document.getElementById('plaque-title').textContent = exhibit.title;
    document.getElementById('plaque-story').textContent = exhibit.story;
  },
  closeGalleryPlaque() {
    SOUND_FX.playClick(450);
    this.state.selectedPedestalIndex = -1;
    this.interior3D.resetCamera();
    document.getElementById('gal3d-plaque-card').classList.add('hidden');
  },
  openFinalCeremonyModal() {
    SOUND_FX.playUnlockChime();
    const elapsedMs = Math.max(
      1000,
      (this.state.endTimestamp || Date.now()) - (this.state.startTimestamp || Date.now())
    );
    const totalSec = Math.floor(elapsedMs / 1000);
    const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const secs = String(totalSec % 60).padStart(2, '0');
    document.getElementById('ceremony-elapsed-time').textContent = `${mins}m ${secs}s`;
    const grid = document.getElementById('ceremony-timeline-grid');
    grid.innerHTML = '';
    DATA.floors.forEach((f) => {
      const card = document.createElement('div');
      card.className = 'bg-white border-2 border-black shadow-brutalSm p-4 rounded-xl space-y-2';
      const listItems = f.exhibits
        .map((ex) => `<li class="text-xs font-medium"><strong>${ex.year}</strong> — ${ex.title}</li>`)
        .join('');
      card.innerHTML = `
        <div class="flex items-center justify-between font-mono text-xs font-bold">
          <span class="px-2 py-0.5 bg-black text-sun rounded">ÉTAGE ${f.number}</span>
          <span>${f.era} • ${f.themeName}</span>
        </div>
        <ul class="space-y-1.5 pt-1 text-zinc-900">
          ${listItems}
        </ul>
      `;
      grid.appendChild(card);
    });
    document.getElementById('final-ceremony-modal').classList.remove('hidden');
  },
  // =========================================================================
  // MODALE GRAND FORMAT D'ARCHIVE (VUE 2)
  // =========================================================================
  openExhibitModal(exhibitId) {
    const floor = DATA.floors[this.state.selectedFloorIndex];
    const exhibit = floor.exhibits.find((e) => e.id === exhibitId);
    if (!exhibit) return;
    this.state.openExhibitId = exhibitId;
    const isSolved = Boolean(this.state.solvedExhibits[exhibit.id]);
    document.getElementById('detail-modal-year').textContent = exhibit.year;
    document.getElementById('detail-modal-digit-badge').textContent =
      `CHIFFRE #${exhibit.digitSlot} DU CODE`;
    document.getElementById('detail-modal-tag').textContent = exhibit.tag;
    document.getElementById('detail-modal-title').textContent = exhibit.title;
    document.getElementById('detail-modal-ref').textContent = exhibit.ref;
    document.getElementById('detail-modal-svg-slot').innerHTML = renderTechnicalSvg(exhibit.svgType);
    document.getElementById('detail-modal-story').textContent = exhibit.story;
    document.getElementById('detail-modal-note').textContent = exhibit.curatorDetail;
    document.getElementById('detail-modal-question').textContent = exhibit.question;
    const statusPill = document.getElementById('detail-modal-status-pill');
    const feedbackEl = document.getElementById('detail-modal-feedback');
    if (isSolved) {
      statusPill.textContent = `CHIFFRE #${exhibit.digitSlot} RÉVÉLÉ : ${exhibit.digitValue}`;
      statusPill.className = 'px-2.5 py-0.5 bg-emeraldStamp text-white font-mono text-xs font-bold uppercase border border-black rounded';
      feedbackEl.classList.remove('hidden');
      feedbackEl.className = 'mt-3.5 p-3 font-mono text-xs sm:text-sm font-bold border-2 border-black rounded-lg bg-emerald-200 text-black';
      feedbackEl.textContent = `Indice extrait ! Le chiffre #${exhibit.digitSlot} du sas de salle est ${exhibit.digitValue}.`;
    } else {
      statusPill.textContent = `CHIFFRE #${exhibit.digitSlot} VERROUILLÉ`;
      statusPill.className = 'px-2.5 py-0.5 bg-paperAlt text-black font-mono text-xs font-bold uppercase border border-black rounded';
      feedbackEl.classList.add('hidden');
    }
    const optionsContainer = document.getElementById('detail-modal-options');
    optionsContainer.innerHTML = '';
    exhibit.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isWinning = isSolved && opt === exhibit.answer;
      btn.className = `py-2.5 px-4 font-mono text-sm font-extrabold border-2 border-black shadow-brutalSm rounded-lg transition cursor-pointer ${
        isWinning ? 'bg-emeraldStamp text-white' : 'bg-paper text-black hover:bg-sun'
      }`;
      btn.textContent = `Valeur : ${opt}`;
      btn.addEventListener('click', () => this.answerExhibitQuestion(exhibit, opt));
      optionsContainer.appendChild(btn);
    });
    document.getElementById('exhibit-detail-modal').classList.remove('hidden');
  },
  answerExhibitQuestion(exhibit, chosenOption) {
    const fb = document.getElementById('detail-modal-feedback');
    fb.classList.remove('hidden');
    if (chosenOption === exhibit.answer) {
      SOUND_FX.playUnlockChime();
      this.state.solvedExhibits[exhibit.id] = true;
      this.openExhibitModal(exhibit.id);
      this.renderArchives2DView();
    } else {
      SOUND_FX.playError();
      fb.className = 'mt-3.5 p-3 font-mono text-xs sm:text-sm font-bold border-2 border-black rounded-lg bg-coral text-white';
      fb.textContent = `Valeur "${chosenOption}" incorrecte. Relisez la note du conservateur ci-dessus.`;
      const quizBox = document.getElementById('detail-modal-quiz-box');
      quizBox.classList.remove('animate-shake');
      void quizBox.offsetWidth;
      quizBox.classList.add('animate-shake');
    }
  },
  closeExhibitModal() {
    SOUND_FX.playClick(440);
    this.state.openExhibitId = null;
    document.getElementById('exhibit-detail-modal').classList.add('hidden');
  },
  // =========================================================================
  // RÉINITIALISATION COMPLÈTE
  // =========================================================================
  resetAllProgress() {
    SOUND_FX.playClick(380);
    this.state.sasIndex = 0;
    this.state.selectedSasOption = '';
    this.state.selectedFloorIndex = 0;
    this.state.unlocked2DFloors = [true, false, false, false];
    this.state.solvedFloors = [false, false, false, false];
    this.state.solvedExhibits = {};
    this.state.keypadDigits = [];
    this.state.openExhibitId = null;
    this.state.selectedPedestalIndex = -1;
    this.state.startTimestamp = null;
    this.state.endTimestamp = null;
    document.getElementById('sas-code-input').value = '';
    document.getElementById('sas-feedback-banner').classList.add('hidden');
    document.getElementById('int2d-keypad-feedback').classList.add('hidden');
    document.getElementById('exhibit-detail-modal').classList.add('hidden');
    document.getElementById('final-ceremony-modal').classList.add('hidden');
    this.exterior3D.resetAllVisuals();
    this.setActiveView('SAS');
  },
};
// Raccourcis clavier (Échap pour fermer les modales, 0-9 / Entrée / Backspace pour le digicode 2D)
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (UI_CONTROLLER.state.openExhibitId) {
      UI_CONTROLLER.closeExhibitModal();
    } else if (
      UI_CONTROLLER.state.activeView === 'VIEW3_INTERIOR' &&
      UI_CONTROLLER.state.selectedPedestalIndex !== -1
    ) {
      UI_CONTROLLER.closeGalleryPlaque();
    }
    return;
  }
  if (UI_CONTROLLER.state.activeView !== 'VIEW2_ARCHIVES' || UI_CONTROLLER.state.openExhibitId) {
    return;
  }
  if (e.key >= '0' && e.key <= '9') {
    UI_CONTROLLER.handle2DKeypadPress(e.key);
  } else if (e.key === 'Backspace') {
    UI_CONTROLLER.handle2DKeypadPress('C');
  } else if (e.key === 'Enter') {
    UI_CONTROLLER.submit2DFloorCode();
  }
});
// Boucle d'animation démarrée après window.onload
window.onload = function () {
  UI_CONTROLLER.init();
  function animateLoop() {
    requestAnimationFrame(animateLoop);
    if (!UI_CONTROLLER.exterior3D.isPaused) {
      const dt = UI_CONTROLLER.exterior3D.clock.getDelta();
      const el = UI_CONTROLLER.exterior3D.clock.elapsedTime;
      UI_CONTROLLER.exterior3D.update(dt, el);
    }
    if (!UI_CONTROLLER.interior3D.isPaused) {
      const dt = UI_CONTROLLER.interior3D.clock.getDelta();
      const el = UI_CONTROLLER.interior3D.clock.elapsedTime;
      UI_CONTROLLER.interior3D.update(dt, el);
    }
  }
  animateLoop();
};