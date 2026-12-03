/**
 * 1. CONFIGURATION & DONNÉES MÉTIER (2006–2046)
 */
const MuseumConfig = Object.freeze({
  storageKey: 'musee_2046_brutalist_state_v1',
  sasChallenges: [
    {
      id: 'sas-anomaly-1',
      code: 'TEST #01 • DÉTECTION D\'ANOMALIE',
      prompt:
        'Quelle série temporelle présente une rupture logique / statistique incohérente dans nos archives 2006–2046 ?',
      options: [
        { label: '2007 : Écran tactile • 2012 : CRISPR • 2020 : ARN', value: 'COHERENT_A' },
        { label: '2006 : Découverte de l\'électricité statique en 1999 av. J.-C.', value: 'ANOMALIE_CHRONO' },
        { label: '2029 : Stockage sodium-ion • 2036 : Jumeaux climatiques', value: 'COHERENT_B' },
        { label: '2041 : Correction quantique • 2046 : Archive centenaire', value: 'COHERENT_C' },
      ],
      expectedValue: 'ANOMALIE_CHRONO',
      successMessage: 'Anomalie chronologique isolée. Signature logique IA confirmée.',
    },
    {
      id: 'sas-sequence-2',
      code: 'TEST #02 • SUITE ALGORITHMIQUE',
      prompt:
        'Complétez la suite de latence (en ms) : 4 → 8 → 16 → 32 → ? Quelle valeur prouve un calcul exact ?',
      options: [
        { label: '48', value: '48' },
        { label: '64', value: '64' },
        { label: '96', value: '96' },
        { label: 'Je ressens une hésitation humaine', value: 'HESITATION' },
      ],
      expectedValue: '64',
      successMessage: 'Progression géométrique ×2 validée (32 × 2 = 64). Accès autorisé.',
    },
    {
      id: 'sas-checksum-3',
      code: 'TEST #03 • CONTRÔLE D\'INTÉGRITÉ',
      prompt:
        'Somme de contrôle des chiffres pairs de [2, 5, 8, 9, 4] : quel est le total exact ?',
      options: [
        { label: '14', value: '14' },
        { label: '16', value: '16' },
        { label: '19', value: '19' },
        { label: '28', value: '28' },
      ],
      expectedValue: '14',
      successMessage: 'Somme des valeurs paires (2 + 8 + 4 = 14) vérifiée avec succès.',
    },
  ],
  rooms: [
    {
      id: 'room-01',
      number: '01',
      era: '2006–2016',
      title: 'Salle 01 : L\'Éveil Connecté & Génétique',
      shortLabel: 'S01 • 06–16',
      curatorialNote:
        'Première décennie d\'observation : l\'informatique mobile devient tactile, la biologie moléculaire gagne en précision et les constellations miniatures se multiplient.',
      riddlePrompt:
        'Composez le code à 4 chiffres à partir des indices d\'archive : [Dernier chiffre de 2007] + [2e chiffre de 2012] + [Nombre de guides ARN notés] + [Écart 2012 − 2007].',
      hintText: '2007 → "7" | 2012 (2e chiffre) → "1" | guides ARN → "2" | 2012 − 2007 → "5" => Code : 7125.',
      secretCode: '7125',
      inventions: [
        {
          year: '2007',
          ref: 'INV-06-A',
          category: 'INTERFACE & MOBILITÉ',
          title: 'Smartphone Multi-Touch Grand Public',
          description:
            'L\'interface tactile capacitive redéfinit l\'accès quotidien à la cartographie, aux messages et aux services nomades.',
          clueTag: 'INDICE [1/4]',
          clueDetail: 'Dernier chiffre de l\'année 2007 : 7',
        },
        {
          year: '2012',
          ref: 'INV-12-B',
          category: 'GÉNOMIQUE',
          title: 'Édition Génétique CRISPR-Cas9',
          description:
            'Une méthode programmable permet de cibler et modifier des séquences d\'ADN avec une rapidité sans précédent.',
          clueTag: 'INDICE [2/4 & 3/4]',
          clueDetail: '2e chiffre de 2012 = 1 • 2 guides ARN identifiés',
        },
        {
          year: '2014',
          ref: 'INV-14-C',
          category: 'ORBITAL LÉGER',
          title: 'Essor des CubeSats & Micro-Satellites',
          description:
            'Des formats standards réduisent les coûts d\'accès à l\'orbite basse pour la télédétection et la recherche.',
          clueTag: 'INDICE [4/4]',
          clueDetail: 'Écart d\'années entre 2012 et 2007 : 5',
        },
        {
          year: '2016',
          ref: 'INV-16-D',
          category: 'CALCUL NEURONAL',
          title: 'Apprentissage Profond & Planification',
          description:
            'Les réseaux profonds transforment la vision par ordinateur, la reconnaissance vocale et la recherche de stratégies.',
          clueTag: 'ARCHIVE VÉRIFIÉE',
          clueDetail: 'Référence de transition vers la décennie 2016–2026',
        },
      ],
    },
    {
      id: 'room-02',
      number: '02',
      era: '2016–2026',
      title: 'Salle 02 : L\'Ère Générative & Sobriété Numérique',
      shortLabel: 'S02 • 16–26',
      curatorialNote:
        'Deuxième décennie : l\'IA générative s\'intègre aux outils de création et de code tandis que l\'éco-conception logicielle s\'impose comme réflexe d\'ingénierie.',
      riddlePrompt:
        'Déduisez le code à 4 chiffres : [Chiffre des unités de 2020] + [Nombre de règles de sobriété cités] + [Chiffre des dizaines de 2024] + [Dernier chiffre de 2026].',
      hintText: '2020 unité → "0" | règles sobriété → "3" | 2024 dizaine → "2" | 2026 dernier → "6" => Code : 0326.',
      secretCode: '0326',
      inventions: [
        {
          year: '2020',
          ref: 'INV-20-A',
          category: 'SANTÉ & DONNÉES',
          title: 'Télémédecine & Plateformes ARN',
          description:
            'La mutualisation des données scientifiques et les consultations à distance accélèrent l\'adaptation des systèmes de santé.',
          clueTag: 'INDICE [1/4]',
          clueDetail: 'Chiffre des unités de l\'année 2020 : 0',
        },
        {
          year: '2023',
          ref: 'INV-23-B',
          category: 'IA GÉNÉRATIVE',
          title: 'Modèles Multimodaux & Copilotes Techniques',
          description:
            'La synthèse de texte, de schémas et de code accélère le prototypage et l\'analyse documentaire.',
          clueTag: 'INDICE [2/4]',
          clueDetail: '3 règles : mesurer, alléger, éviter le superflu',
        },
        {
          year: '2024',
          ref: 'INV-24-C',
          category: 'ÉCO-CONCEPTION',
          title: 'Mesure d\'Impact & Sobriété Logicielle',
          description:
            'La réduction du poids des pages, l\'optimisation des requêtes et l\'allongement de vie des terminaux deviennent des critères clés.',
          clueTag: 'INDICE [3/4]',
          clueDetail: 'Chiffre des dizaines de l\'année 2024 : 2',
        },
        {
          year: '2026',
          ref: 'INV-26-D',
          category: 'COLLECTIFS & OPEN SOURCE',
          title: 'Hackathons & Communs Numériques',
          description:
            'Des équipes étudiantes et ingénieurs conçoivent en quelques heures des prototypes ouverts et documentés.',
          clueTag: 'INDICE [4/4]',
          clueDetail: 'Dernier chiffre de l\'année 2026 : 6',
        },
      ],
    },
    {
      id: 'room-03',
      number: '03',
      era: '2026–2036',
      title: 'Salle 03 : Énergie Bas-Carbone & Réseaux Résilients',
      shortLabel: 'S03 • 26–36',
      curatorialNote:
        'Troisième décennie : la transition énergétique s\'appuie sur le stockage distribué, les matériaux bas-carbone et des réseaux capables de fonctionner en mode dégradé.',
      riddlePrompt:
        'Calibrez le code à 4 chiffres : [Nombre de piliers du micro-réseau] + [Chiffre des unités de 2032] + [Chiffre des dizaines de 2035] + [Dernier chiffre de 2036].',
      hintText: 'Piliers → "4" | 2032 unité → "2" | 2035 dizaine → "3" | 2036 dernier → "6" => Code : 4236.',
      secretCode: '4236',
      inventions: [
        {
          year: '2029',
          ref: 'INV-29-A',
          category: 'STOCKAGE',
          title: 'Batteries Sodium-Ion & Stockage Local',
          description:
            'Des chimies alternatives sans cobalt ni nickel renforcent la résilience des réseaux électriques locaux.',
          clueTag: 'INDICE [1/4]',
          clueDetail: '4 piliers notés : production, stockage, pilotage, sobriété',
        },
        {
          year: '2032',
          ref: 'INV-32-B',
          category: 'RÉSEAUX P2P',
          title: 'Maillage Pair-à-Pair & Continuité Locale',
          description:
            'Les échanges de proximité restent opérationnels même lorsque les liaisons centrales sont saturées ou hors ligne.',
          clueTag: 'INDICE [2/4]',
          clueDetail: 'Chiffre des unités de l\'année 2032 : 2',
        },
        {
          year: '2035',
          ref: 'INV-35-C',
          category: 'MATÉRIAUX',
          title: 'Liants Bas-Carbone & Recyclage Avancé',
          description:
            'Les filières industrielles diminuent nettement l\'empreinte carbone des chantiers et des composants électroniques.',
          clueTag: 'INDICE [3/4]',
          clueDetail: 'Chiffre des dizaines de l\'année 2035 : 3',
        },
        {
          year: '2036',
          ref: 'INV-36-D',
          category: 'PRÉVISION CLIMATIQUE',
          title: 'Jumeaux Numériques Territoriaux',
          description:
            'Les modèles haute résolution aident les communes à planifier l\'eau, l\'ombre urbaine et les infrastructures.',
          clueTag: 'INDICE [4/4]',
          clueDetail: 'Dernier chiffre de l\'année 2036 : 6',
        },
      ],
    },
    {
      id: 'room-04',
      number: '04',
      era: '2036–2046',
      title: 'Salle 04 : Symbiose Humaine & Horizons 2046',
      shortLabel: 'S04 • 36–46',
      curatorialNote:
        'Quatrième décennie : calcul quantique corrigé en erreur, médecine préventive et architecture urbaine régénérative convergent vers l\'Archive 2046.',
      riddlePrompt:
        'Dernier code à 4 chiffres : [Nombre de modules de la serre cités] + [Chiffre des dizaines de 2041] + [Chiffre des unités de 2044] + [Dernier chiffre de 2046].',
      hintText: 'Modules de serre → "2" | 2041 dizaine → "4" | 2044 unité → "4" | 2046 dernier → "6" => Code : 2446.',
      secretCode: '2446',
      inventions: [
        {
          year: '2039',
          ref: 'INV-39-A',
          category: 'MÉDECINE',
          title: 'Biomarqueurs Non Invasifs & Prévention',
          description:
            'Le suivi physiologique doux favorise la détection précoce et l\'accompagnement personnalisé.',
          clueTag: 'INDICE [1/4]',
          clueDetail: '2 modules de serre bioclimatique référencés',
        },
        {
          year: '2041',
          ref: 'INV-41-B',
          category: 'QUANTIQUE',
          title: 'Calcul Quantique Tolérant aux Fautes',
          description:
            'La correction d\'erreurs matérielle ouvre des simulations moléculaires rapides pour la santé et l\'énergie.',
          clueTag: 'INDICE [2/4]',
          clueDetail: 'Chiffre des dizaines de l\'année 2041 : 4',
        },
        {
          year: '2044',
          ref: 'INV-44-C',
          category: 'URBANISME',
          title: 'Villes Régénératives & Îlots Frais',
          description:
            'La végétalisation, la perméabilité des sols et les mobilités douces apaisent l\'espace urbain.',
          clueTag: 'INDICE [3/4]',
          clueDetail: 'Chiffre des unités de l\'année 2044 : 4',
        },
        {
          year: '2046',
          ref: 'INV-46-D',
          category: 'MÉMOIRE COLLECTIVE',
          title: 'Musée des Réussites de l\'Humanité',
          description:
            'Synthèse de quarante années d\'innovations humaines et technologiques (2006–2046) transmises aux générations futures.',
          clueTag: 'INDICE [4/4]',
          clueDetail: 'Dernier chiffre de l\'année 2046 : 6',
        },
      ],
    },
  ],
});
/**
 * 2. CLIENT API NODE / EXPRESS AVEC REPLI LOCAL AUTONOME
 * Tente d'appeler /api/unlock-room/:roomId si un backend Express tourne,
 * et bascule automatiquement sur la validation locale si la route n'est pas joignable.
 */
const ExpressApiClient = {
  async verifyCaptcha({ challengeId, answer }) {
    try {
      const res = await fetch('/api/captcha', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId, answer }),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (_err) {
      // Backend Express absent ou hors ligne : repli local silencieux
    }
    const challenge = MuseumConfig.sasChallenges.find((c) => c.id === challengeId);
    const valid = Boolean(challenge) && answer.trim().toUpperCase() === challenge.expectedValue.toUpperCase();
    return {
      valid,
      source: 'local-fallback',
      message: valid
        ? challenge.successMessage
        : 'Vérification négative : la réponse fournie ne correspond pas aux critères algorithmiques attendus.',
    };
  },
  async unlockRoom(roomId, code) {
    try {
      const res = await fetch(`/api/unlock-room/${encodeURIComponent(roomId)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (_err) {
      // Repli local lorsque le serveur Node/Express n'est pas démarré
    }
    const room = MuseumConfig.rooms.find((r) => r.id === roomId);
    const unlocked = Boolean(room) && code === room.secretCode;
    return {
      unlocked,
      source: 'local-fallback',
      message: unlocked
        ? `Code ${code} accepté. Verrou de la ${room.title} levé.`
        : `Code ${code} refusé. Consultez les indices d'archive ou l'indice d'énigme.`,
    };
  },
};
/**
 * 3. GESTION D'ÉTAT CENTRALISÉE
 */
const StateStore = {
  createInitialState() {
    return {
      sasValidated: false,
      captchaIndex: 0,
      selectedCaptchaOption: '',
      currentRoomIndex: 0,
      unlockedRooms: [true, false, false, false],
      keypadInput: [],
      highlightClues: false,
      showPuzzleHint: false,
    };
  },
  load() {
    try {
      const raw = localStorage.getItem(MuseumConfig.storageKey);
      if (!raw) return this.createInitialState();
      const parsed = JSON.parse(raw);
      return {
        ...this.createInitialState(),
        ...parsed,
        unlockedRooms: Array.isArray(parsed.unlockedRooms) && parsed.unlockedRooms.length === 4
          ? [true, ...parsed.unlockedRooms.slice(1).map(Boolean)]
          : [true, false, false, false],
        keypadInput: Array.isArray(parsed.keypadInput) ? parsed.keypadInput.slice(0, 4) : [],
      };
    } catch (_err) {
      return this.createInitialState();
    }
  },
  save(state) {
    try {
      localStorage.setItem(MuseumConfig.storageKey, JSON.stringify(state));
    } catch (_err) {
      // Ignorer les erreurs de quota stockage
    }
  },
  clear() {
    try {
      localStorage.removeItem(MuseumConfig.storageKey);
    } catch (_err) {
      // Ignorer
    }
  },
};
/**
 * 4. RENDERERS UI NÉO-BRUTALISTES
 */
const BrutalistRenderer = {
  renderAll(state) {
    this.renderHeader(state);
    this.renderSasSection(state);
    this.renderMuseumSection(state);
  },
  renderHeader(state) {
    const sasBadge = document.getElementById('header-sas-badge');
    if (state.sasValidated) {
      sasBadge.textContent = 'SAS IA : VALIDÉ';
      sasBadge.className =
        'px-3 py-1 font-mono text-xs font-bold uppercase border-2 border-black bg-stampGreen text-white shadow-brutalSm transition-colors';
    } else {
      sasBadge.textContent = 'SAS IA : VERROUILLÉ';
      sasBadge.className =
        'px-3 py-1 font-mono text-xs font-bold uppercase border-2 border-black bg-stampRed text-white shadow-brutalSm transition-colors';
    }
    const tracker = document.getElementById('header-rooms-tracker');
    tracker.innerHTML = '';
    MuseumConfig.rooms.forEach((room, idx) => {
      const isUnlocked = state.sasValidated && state.unlockedRooms[idx];
      const isCurrent = state.sasValidated && state.currentRoomIndex === idx;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.disabled = !isUnlocked;
      let styleClasses = 'bg-zinc-200 text-zinc-500 border-black/40 cursor-not-allowed';
      if (isCurrent) {
        styleClasses = 'bg-stampAmber text-black border-black shadow-brutalSm cursor-pointer';
      } else if (isUnlocked) {
        styleClasses = 'bg-white text-black border-black hover:bg-paperDark cursor-pointer';
      }
      btn.className = `px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase border-2 transition text-center ${styleClasses}`;
      btn.textContent = `${room.shortLabel} ${isUnlocked ? (isCurrent ? '●' : '✓') : '🔒'}`;
      btn.title = isUnlocked ? `Aller à ${room.title}` : `${room.title} (verrouillée)`;
      btn.addEventListener('click', () => {
        if (isUnlocked) AppController.selectRoom(idx);
      });
  tracker.appendChild(btn);
    });
  },
  renderSasSection(state) {
    const sasSection = document.getElementById('sas-ia-section');
    if (state.sasValidated) {
      sasSection.classList.add('hidden');
      return;
    }
    sasSection.classList.remove('hidden');
    const challenge = MuseumConfig.sasChallenges[state.captchaIndex];
    document.getElementById('captcha-challenge-code').textContent = challenge.code;
    document.getElementById('captcha-question-text').textContent = challenge.prompt;
    const optionsGrid = document.getElementById('captcha-options-grid');
    optionsGrid.innerHTML = '';
    challenge.options.forEach((opt) => {
      const selected = state.selectedCaptchaOption === opt.value;
      const cardBtn = document.createElement('button');
      cardBtn.type = 'button';
      cardBtn.className = `p-3.5 text-left font-mono text-xs sm:text-sm font-bold border-2 border-black transition cursor-pointer flex items-start justify-between gap-2 ${
        selected
          ? 'bg-black text-stampAmber shadow-brutalSm'
          : 'bg-white text-black hover:bg-stampAmber/40'
      }`;
      cardBtn.innerHTML = `
        <span class="leading-snug">${opt.label}</span>
        <span class="shrink-0 px-1.5 py-0.5 text-[10px] border border-current">${selected ? 'SÉLECTION' : 'CHOIX'}</span>
      `;
      cardBtn.addEventListener('click', () => {
        AppController.selectCaptchaOption(opt.value);
      });
      optionsGrid.appendChild(cardBtn);
    });
  },
  renderMuseumSection(state) {
    const museumSection = document.getElementById('museum-escape-section');
    if (!state.sasValidated) {
      museumSection.classList.add('hidden');
      return;
    }
    museumSection.classList.remove('hidden');
    const room = MuseumConfig.rooms[state.currentRoomIndex];
    const unlockedCount = state.unlockedRooms.filter(Boolean).length;
    const allUnlocked = unlockedCount === MuseumConfig.rooms.length;
    const nextRoomIndex = state.currentRoomIndex + 1;
    const hasNextRoom = nextRoomIndex < MuseumConfig.rooms.length;
    document.getElementById('room-era-badge').textContent = `PÉRIODE ${room.era}`;
    document.getElementById('room-status-label').textContent = allUnlocked
      ? 'ARCHIVE OUVERTE'
      : state.unlockedRooms[nextRoomIndex]
      ? 'SAS FRANCHI'
      : 'EN COURS D\'EXTRACTION';
    document.getElementById('room-main-title').textContent = room.title;
    document.getElementById('room-curatorial-note').textContent = room.curatorialNote;
    document.getElementById('room-progress-counter').textContent = `SALLES DÉBLOQUÉES : ${unlockedCount} / 4`;
    document.getElementById('room-archive-count').textContent = `${room.inventions.length} FICHES`;
    // Bouton surlignage d'indices
    const clueBtn = document.getElementById('btn-toggle-clues');
    clueBtn.className = `px-3.5 py-2 font-mono text-xs font-bold uppercase border-2 border-black shadow-brutalSm transition cursor-pointer ${
      state.highlightClues ? 'bg-stampAmber text-black' : 'bg-paper text-black hover:bg-stampAmber'
    }`;
    clueBtn.textContent = state.highlightClues
      ? 'Indices d\'archive surlignés ✓'
      : 'Surligner les indices d\'archive';
    // Cartes d'inventions
    this.renderInventionsGrid(room, state.highlightClues);
    // Panneau clavier & énigme
    document.getElementById('keypad-room-tag').textContent = hasNextRoom
      ? `SAS SALLE ${room.number} → 0${nextRoomIndex + 1}`
      : 'VERROU FINAL • ARCHIVE 2046';
    document.getElementById('room-puzzle-prompt').textContent = room.riddlePrompt;
    const validateBtn = document.getElementById('btn-validate-room-code');
    if (!hasNextRoom) {
      validateBtn.textContent = allUnlocked
        ? 'Archive 2046 Déverrouillée ✓'
        : 'Valider le code de l\'Archive 2046 →';
    } else {
      validateBtn.textContent = state.unlockedRooms[nextRoomIndex]
        ? `Salle 0${nextRoomIndex + 1} Déverrouillée ✓`
        : `Déverrouiller Salle 0${nextRoomIndex + 1} →`;
    }
    // Indice d'énigme
    const hintBox = document.getElementById('puzzle-hint-box');
    if (state.showPuzzleHint) {
      hintBox.textContent = `Indice : ${room.hintText}`;
      hintBox.classList.remove('hidden');
    } else {
      hintBox.classList.add('hidden');
    }
    this.renderKeypad(state.keypadInput);
    // Barre de progression globale
    const pct = Math.round((unlockedCount / MuseumConfig.rooms.length) * 100);
    document.getElementById('expedition-percent-label').textContent = `${pct}% (${unlockedCount}/4)`;
    document.getElementById('expedition-progress-bar').style.width = `${pct}%`;
    // Écran de fin Grande Archive 2046
    const finalArchiveEl = document.getElementById('grand-archive-2046');
    if (allUnlocked) {
      finalArchiveEl.classList.remove('hidden');
    } else {
      finalArchiveEl.classList.add('hidden');
    }
  },
  renderInventionsGrid(room, highlightClues) {
    const grid = document.getElementById('inventions-cards-grid');
    grid.innerHTML = '';
    room.inventions.forEach((inv) => {
      const article = document.createElement('article');
      article.className =
        'bg-white border-2 border-black shadow-brutal p-4 sm:p-5 flex flex-col justify-between gap-4';
      const clueClasses = highlightClues
        ? 'bg-stampAmber text-black border-2 border-black font-bold'
        : 'bg-paper text-zinc-900 border border-black/40';
      article.innerHTML = `
        <div>
          <div class="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b-2 border-black">
            <span class="font-mono text-xs font-bold px-2 py-0.5 bg-black text-white">
              ${inv.year}
            </span>
            <span class="font-mono text-[11px] font-bold uppercase">
              ${inv.ref} • ${inv.category}
            </span>
          </div>
          <h3 class="font-display text-lg sm:text-xl leading-snug mb-2">
            ${inv.title}
          </h3>
          <p class="text-xs sm:text-sm text-zinc-800 leading-relaxed">
            ${inv.description}
          </p>
        </div>
        <div class="p-2.5 font-mono text-xs transition ${clueClasses}">
          <span class="block text-[10px] uppercase opacity-75">${inv.clueTag}</span>
          <span>${inv.clueDetail}</span>
        </div>
      `;
      grid.appendChild(article);
    });
  },
  renderKeypad(keypadInput) {
    const slots = [0, 1, 2, 3].map((idx) => keypadInput[idx] ?? '_');
    document.getElementById('keypad-screen-value').textContent = slots.join(' ');
    const keypadGrid = document.getElementById('mechanical-keypad-grid');
    keypadGrid.innerHTML = '';
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
    keys.forEach((key) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = key;
      const isAction = key === 'C' || key === '⌫';
      btn.className = `py-2.5 font-mono text-base font-bold border-2 border-black shadow-brutalSm active:translate-x-[1px] active:translate-y-[1px] transition cursor-pointer ${
        isAction
          ? 'bg-paperDark text-black hover:bg-stampRed hover:text-white'
          : 'bg-white text-black hover:bg-stampAmber'
      }`;
      btn.addEventListener('click', () => {
        AppController.pressKeypadKey(key);
      });
      keypadGrid.appendChild(btn);
    });
  },
};
/**
 * 5. CONTRÔLEUR D'APPLICATION
 */
const AppController = {
  state: StateStore.load(),
  init() {
    if (this.state.selectedCaptchaOption) {
      document.getElementById('captcha-answer-input').value = this.state.selectedCaptchaOption;
    }
    BrutalistRenderer.renderAll(this.state);
  },
  selectCaptchaOption(value) {
    this.state.selectedCaptchaOption = value;
    document.getElementById('captcha-answer-input').value = value;
    StateStore.save(this.state);
    BrutalistRenderer.renderSasSection(this.state);
  },
  nextCaptchaChallenge() {
    this.state.captchaIndex = (this.state.captchaIndex + 1) % MuseumConfig.sasChallenges.length;
    this.state.selectedCaptchaOption = '';
    document.getElementById('captcha-answer-input').value = '';
    document.getElementById('captcha-feedback').classList.add('hidden');
    StateStore.save(this.state);
    BrutalistRenderer.renderSasSection(this.state);
  },
  async verifySasCaptcha() {
    const inputEl = document.getElementById('captcha-answer-input');
    const answer = inputEl.value.trim() || this.state.selectedCaptchaOption;
    const challenge = MuseumConfig.sasChallenges[this.state.captchaIndex];
    const feedbackEl = document.getElementById('captcha-feedback');
    if (!answer) {
      this.showFeedback(feedbackEl, 'Sélectionnez une carte ou saisissez une réponse pour tester le Sas IA.', false);
      return;
    }
    const result = await ExpressApiClient.verifyCaptcha({
      challengeId: challenge.id,
      answer,
    });
    if (result.valid) {
      this.showFeedback(feedbackEl, `${result.message} Ouverture des salles...`, true);
      this.state.sasValidated = true;
      StateStore.save(this.state);
      BrutalistRenderer.renderHeader(this.state);
      setTimeout(() => {
        BrutalistRenderer.renderAll(this.state);
      }, 400);
    } else {
      this.showFeedback(feedbackEl, result.message, false);
      const box = document.getElementById('captcha-box');
      box.classList.remove('shake-error');
      void box.offsetWidth;
      box.classList.add('shake-error');
    }
  },
  bypassSasForTest() {
    this.state.sasValidated = true;
    StateStore.save(this.state);
    BrutalistRenderer.renderAll(this.state);
  },
  selectRoom(roomIndex) {
    if (!this.state.unlockedRooms[roomIndex]) return;
    this.state.currentRoomIndex = roomIndex;
    this.state.keypadInput = [];
    this.state.showPuzzleHint = false;
    document.getElementById('keypad-feedback').classList.add('hidden');
    StateStore.save(this.state);
    BrutalistRenderer.renderAll(this.state);
  },
  toggleCluesHighlight() {
    this.state.highlightClues = !this.state.highlightClues;
    StateStore.save(this.state);
    BrutalistRenderer.renderMuseumSection(this.state);
  },
  togglePuzzleHint() {
    this.state.showPuzzleHint = !this.state.showPuzzleHint;
    StateStore.save(this.state);
    BrutalistRenderer.renderMuseumSection(this.state);
  },
  pressKeypadKey(key) {
    if (key === 'C') {
      this.state.keypadInput = [];
    } else if (key === '⌫') {
      this.state.keypadInput.pop();
    } else if (this.state.keypadInput.length < 4) {
      this.state.keypadInput.push(key);
    }
    StateStore.save(this.state);
    BrutalistRenderer.renderKeypad(this.state.keypadInput);
  },
  async validateRoomCode() {
    const feedbackEl = document.getElementById('keypad-feedback');
    const code = this.state.keypadInput.join('');
    if (code.length < 4) {
      this.showFeedback(feedbackEl, 'Saisissez 4 chiffres sur le clavier avant de valider.', false);
      return;
    }
    const currentRoom = MuseumConfig.rooms[this.state.currentRoomIndex];
    const result = await ExpressApiClient.unlockRoom(currentRoom.id, code);
    if (result.unlocked) {
      const nextIdx = this.state.currentRoomIndex + 1;
      if (nextIdx < MuseumConfig.rooms.length) {
        this.state.unlockedRooms[nextIdx] = true;
        this.state.keypadInput = [];
        this.state.showPuzzleHint = false;
        this.showFeedback(feedbackEl, `${result.message} Passage à la ${MuseumConfig.rooms[nextIdx].title}.`, true);
        StateStore.save(this.state);
        BrutalistRenderer.renderHeader(this.state);
        setTimeout(() => {
          this.state.currentRoomIndex = nextIdx;
          document.getElementById('keypad-feedback').classList.add('hidden');
          StateStore.save(this.state);
          BrutalistRenderer.renderAll(this.state);
        }, 500);
      } else {
        this.state.unlockedRooms[this.state.currentRoomIndex] = true;
        this.state.keypadInput = [];
        this.showFeedback(feedbackEl, `${result.message} Grande Archive 2046 révélée !`, true);
        StateStore.save(this.state);
        BrutalistRenderer.renderAll(this.state);
        document.getElementById('grand-archive-2046').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    } else {
      this.state.keypadInput = [];
      StateStore.save(this.state);
      BrutalistRenderer.renderKeypad(this.state.keypadInput);
      this.showFeedback(feedbackEl, result.message, false);
      const panel = document.getElementById('keypad-panel');
      panel.classList.remove('shake-error');
      void panel.offsetWidth;
      panel.classList.add('shake-error');
    }
  },
  resetProgression() {
    StateStore.clear();
    this.state = StateStore.createInitialState();
    document.getElementById('captcha-answer-input').value = '';
    document.getElementById('captcha-feedback').classList.add('hidden');
    document.getElementById('keypad-feedback').classList.add('hidden');
    BrutalistRenderer.renderAll(this.state);
  },

  showFeedback(el, message, isSuccess) {
    el.textContent = message;
    el.classList.remove('hidden');
    el.className = `mt-3 p-3 font-mono text-xs font-bold border-2 border-black ${
      isSuccess ? 'bg-emerald-200 text-black' : 'bg-stampRed text-white'
    }`;
  },
};

window.addEventListener('DOMContentLoaded', () => {
  AppController.init();
});