/**
 * 1. Config et données
 */

const MuseumConfig = Object.freeze({
    storageKey: 'museum_2046_bauhaus_state_v1',

    sasChallenges: [
        {
          id: 'bauhaus-sas-1',
          label: 'DÉFI #01 • LOGIQUE SYSTÈME',
          prompt:
            'Quelle proposition contient une erreur manifeste de chronologie ou de logique ?',
          options: [
            { label: '2007 : Tactile mobile • 2012 : CRISPR • 2020 : ARN', value: 'VALID_A' },
            { label: '2016 : Apprentissage profond • 2024 : Éco-conception', value: 'VALID_B' },
            { label: '2008 : Téléportation quantique de toute la Tour Eiffel à Mars', value: 'FALSE_CLAIM' },
            { label: '2036 : Jumeaux climatiques • 2046 : Archive centenaire', value: 'VALID_C' },
          ],
          expectedValue: 'FALSE_CLAIM',
          successMessage: 'Erreur factuelle détectée avec succès. Accès au Musée 2046 accordé.',
        },
        {
          id: 'bauhaus-sas-2',
          label: 'DÉFI #02 • SÉQUENCE NUMÉRIQUE',
          prompt:
            'Quelle valeur complète la suite arithmetique : 11 → 22 → 33 → 44 → ? ?',
          options: [
            { label: '50', value: '50' },
            { label: '55', value: '55' },
            { label: '66', value: '66' },
            { label: 'Besoin d\'une pause café', value: 'CAFE' },
          ],
          expectedValue: '55',
          successMessage: 'Suite +11 validée (44 + 11 = 55). Sas IA franchi.',
        },
        {
          id: 'bauhaus-sas-3',
          label: 'DÉFI #03 • PRÉCISION BINAIRE',
          prompt:
            'Combien de bits valent "1" dans l\'octet 10110101 ?',
          options: [
            { label: '3', value: '3' },
            { label: '4', value: '4' },
            { label: '5', value: '5' },
            { label: '6', value: '6' },
          ],
          expectedValue: '5',
          successMessage: 'Comptage exact : cinq bits à "1" dans 10110101.',
        },
      ],

      rooms: [
        {
          id: 'room-01',
          number: '01',
          era: '2006–2016',
          title: 'Salle 01 : L\'Éveil Connecté & Génétique',
          shortLabel: 'S01 • 06–16',
          accentClass: 'bg-cobalt text-white',
          curatorialNote:
            'Première salle (2006–2016) : interfaces tactiles, édition génomique CRISPR et satellites compacts.',
          riddlePrompt:
            'Trouvez le code à 4 chiffres : [Dernier chiffre de 2007] + [2e chiffre de 2012] + [Nombre de guides ARN] + [Écart 2012 − 2007].',
          hintText: '2007 → "7" | 2012 (2e chiffre) → "1" | guides ARN → "2" | 2012 − 2007 → "5" => Code : 7125.',
          secretCode: '7125',
          inventions: [
            {
              year: '2007',
              codeRef: 'A-07',
              theme: 'MOBILITÉ',
              title: 'Smartphone Multi-Touch',
              description: 'Généralisation des écrans tactiles multipoints et des applications nomades.',
              clueTag: 'INDICE [1/4]',
              clueText: 'Dernier chiffre de l\'année 2007 : 7',
            },
            {
              year: '2012',
              codeRef: 'A-12',
              theme: 'BIOTECH',
              title: 'CRISPR-Cas9',
              description: 'Outil d\'édition génomique guidé par ARN permettant des modifications ciblées.',
              clueTag: 'INDICE [2/4 & 3/4]',
              clueText: '2e chiffre de 2012 = 1 • 2 guides ARN cités',
            },
            {
              year: '2014',
              codeRef: 'A-14',
              theme: 'ESPACE',
              title: 'Constellations de CubeSats',
              description: 'Satellites compacts standardisés pour l\'observation terrestre et les télécoms.',
              clueTag: 'INDICE [4/4]',
              clueText: 'Écart d\'années 2012 − 2007 = 5',
            },
            {
              year: '2016',
              codeRef: 'A-16',
              theme: 'IA',
              title: 'Réseaux Profonds',
              description: 'Avancées majeures en perception visuelle, traduction et recherche d\'actions.',
              clueTag: 'ARCHIVE NOTÉE',
              clueText: 'Clôture du premier cycle 2006–2016',
            },
          ],
        },
        {
          id: 'room-02',
          number: '02',
          era: '2016–2026',
          title: 'Salle 02 : L\'Ère Générative & Sobriété Numérique',
          shortLabel: 'S02 • 16–26',
          accentClass: 'bg-sun text-black',
          curatorialNote:
            'Deuxième salle (2016–2026) : essor des modèles génératifs, télésanté et éco-conception des services numériques.',
          riddlePrompt:
            'Trouvez le code à 4 chiffres : [Unité de 2020] + [Nombre de règles de sobriété] + [Dizaine de 2024] + [Dernier chiffre de 2026].',
          hintText: '2020 unité → "0" | règles → "3" | 2024 dizaine → "2" | 2026 dernier → "6" => Code : 0326.',
          secretCode: '0326',
          inventions: [
            {
              year: '2020',
              codeRef: 'B-20',
              theme: 'SANTÉ',
              title: 'Télésanté & Vaccins ARN',
              description: 'Déploiement massif du suivi médical à distance et des plateformes ARN messager.',
              clueTag: 'INDICE [1/4]',
              clueText: 'Chiffre des unités de l\'année 2020 : 0',
            },
            {
              year: '2023',
              codeRef: 'B-23',
              theme: 'GÉNÉRATIF',
              title: 'Modèles Multimodaux',
              description: 'Génération assistée de texte, d\'images et de code au service des équipes.',
              clueTag: 'INDICE [2/4]',
              clueText: '3 règles : mesurer, simplifier, réutiliser',
            },
            {
              year: '2024',
              codeRef: 'B-24',
              theme: 'SOBRIÉTÉ',
              title: 'Éco-Conception Logicielle',
              description: 'Optimisation des ressources, cache et durée de vie matérielle intégrés aux projets.',
              clueTag: 'INDICE [3/4]',
              clueText: 'Chiffre des dizaines de l\'année 2024 : 2',
            },
            {
              year: '2026',
              codeRef: 'B-26',
              theme: 'HACKATHONS',
              title: 'Communs & Nuit de l\'Info',
              description: 'Création collective rapide de prototypes web et applicatifs à impact.',
              clueTag: 'INDICE [4/4]',
              clueText: 'Dernier chiffre de l\'année 2026 : 6',
            },
          ],
        },
        {
          id: 'room-03',
          number: '03',
          era: '2026–2036',
          title: 'Salle 03 : Énergie Bas-Carbone & Réseaux Résilients',
          shortLabel: 'S03 • 26–36',
          accentClass: 'bg-coral text-white',
          curatorialNote:
            'Troisième salle (2026–2036) : batteries sodium-ion, réseaux pair-à-pair résilients et jumeaux numériques climatiques.',
          riddlePrompt:
            'Trouvez le code à 4 chiffres : [Nombre de piliers du micro-réseau] + [Unité de 2032] + [Dizaine de 2035] + [Dernier chiffre de 2036].',
          hintText: 'Piliers → "4" | 2032 unité → "2" | 2035 dizaine → "3" | 2036 dernier → "6" => Code : 4236.',
          secretCode: '4236',
          inventions: [
            {
              year: '2029',
              codeRef: 'C-29',
              theme: 'ÉNERGIE',
              title: 'Batteries Sodium-Ion',
              description: 'Stockage stationnaire et local reposant sur des ressources plus abondantes.',
              clueTag: 'INDICE [1/4]',
              clueText: '4 piliers : capter, stocker, réguler, sobre',
            },
            {
              year: '2032',
              codeRef: 'C-32',
              theme: 'RÉSEAU',
              title: 'Réseaux Pair-à-Pair',
              description: 'Communication locale décentralisée garantissant la continuité d\'accès.',
              clueTag: 'INDICE [2/4]',
              clueText: 'Chiffre des unités de l\'année 2032 : 2',
            },
            {
              year: '2035',
              codeRef: 'C-35',
              theme: 'MATÉRIAUX',
              title: 'Industrie Bas-Carbone',
              description: 'Procédés circulaires et matériaux de construction à empreinte réduite.',
              clueTag: 'INDICE [3/4]',
              clueText: 'Chiffre des dizaines de l\'année 2035 : 3',
            },
            {
              year: '2036',
              codeRef: 'C-36',
              theme: 'CLIMAT',
              title: 'Jumeaux Numériques',
              description: 'Simulations urbaines et environnementales pour anticiper les extrêmes.',
              clueTag: 'INDICE [4/4]',
              clueText: 'Dernier chiffre de l\'année 2036 : 6',
            },
          ],
        },
        {
          id: 'room-04',
          number: '04',
          era: '2036–2046',
          title: 'Salle 04 : Symbiose Humaine & Horizons 2046',
          shortLabel: 'S04 • 36–46',
          accentClass: 'bg-black text-sun',
          curatorialNote:
            'Quatrième salle (2036–2046) : calcul quantique corrigé, villes régénératives et inauguration de la Grande Archive 2046.',
          riddlePrompt:
            'Dernier code à 4 chiffres : [Nombre de modules de serre] + [Dizaine de 2041] + [Unité de 2044] + [Dernier chiffre de 2046].',
          hintText: 'Modules de serre → "2" | 2041 dizaine → "4" | 2044 unité → "4" | 2046 dernier → "6" => Code : 2446.',
          secretCode: '2446',
          inventions: [
            {
              year: '2039',
              codeRef: 'D-39',
              theme: 'SANTÉ',
              title: 'Biomarqueurs Continus',
              description: 'Suivi préventif doux et non invasif favorisant le bien-être durable.',
              clueTag: 'INDICE [1/4]',
              clueText: '2 modules de serre bioclimatique notés',
            },
            {
              year: '2041',
              codeRef: 'D-41',
              theme: 'QUANTIQUE',
              title: 'Calcul Quantique Corrigé',
              description: 'Systèmes quantiques tolérants aux erreurs pour la simulation moléculaire.',
              clueTag: 'INDICE [2/4]',
              clueText: 'Chiffre des dizaines de l\'année 2041 : 4',
            },
            {
              year: '2044',
              codeRef: 'D-44',
              theme: 'URBAIN',
              title: 'Villes Régénératives',
              description: 'Espaces publics végétalisés, fraîcheur passive et mobilités apaisées.',
              clueTag: 'INDICE [3/4]',
              clueText: 'Chiffre des unités de l\'année 2044 : 4',
            },
            {
              year: '2046',
              codeRef: 'D-46',
              theme: 'ARCHIVE',
              title: 'Musée des Réussites 2046',
              description: 'Quarante ans de progrès humains et technologiques rassemblés (2006–2046).',
              clueTag: 'INDICE [4/4]',
              clueText: 'Dernier chiffre de l\'année 2046 : 6',
            },
          ],
        },
      ],
    });

    /**
     * 2. CLIENT API EXPRESS AVEC REPLI LOCAL
     */
    const ExpressApiClient = {
      async verifyCaptcha({ challengeId, answer }) {
        try {
          const res = await fetch('/api/captcha', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ challengeId, answer }),
          });
          if (res.ok) return await res.json();
        } catch (_err) {
          // Repli local si pas de serveur Express démarré
        }

        const challenge = MuseumConfig.sasChallenges.find((c) => c.id === challengeId);
        const valid = Boolean(challenge) && answer.trim().toUpperCase() === challenge.expectedValue.toUpperCase();
        return {
          valid,
          message: valid
            ? challenge.successMessage
            : 'Réponse rejetée par le sas IA. Réessayez ou changez d\'épreuve.',
        };
      },

      async unlockRoom(roomId, code) {
        try {
          const res = await fetch(`/api/unlock-room/${encodeURIComponent(roomId)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code }),
          });
          if (res.ok) return await res.json();
        } catch (_err) {
          // Repli local
        }

        const room = MuseumConfig.rooms.find((r) => r.id === roomId);
        const unlocked = Boolean(room) && code === room.secretCode;
        return {
          unlocked,
          message: unlocked
            ? `Code ${code} valide ! ${room.title} déverrouillée.`
            : `Code ${code} incorrect. Vérifiez les indices sur les cartes d'exposition.`,
        };
      },
    };
    /**
     * 3. GESTION D'ÉTAT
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
          // Ignorer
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
     * 4. RENDERERS BAUHAUS
     */
    const BauhausRenderer = {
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
            'px-3 py-1 font-mono text-xs font-bold uppercase border-2 border-black bg-emeraldBauhaus text-black shadow-bauhausSm transition-colors';
        } else {
          sasBadge.textContent = 'SAS IA : VERROUILLÉ';
          sasBadge.className =
            'px-3 py-1 font-mono text-xs font-bold uppercase border-2 border-black bg-coral text-white shadow-bauhausSm transition-colors';
        }

        const tracker = document.getElementById('header-rooms-tracker');
        tracker.innerHTML = '';

        MuseumConfig.rooms.forEach((room, idx) => {
          const isUnlocked = state.sasValidated && state.unlockedRooms[idx];
          const isCurrent = state.sasValidated && state.currentRoomIndex === idx;

          const btn = document.createElement('button');
          btn.type = 'button';
          btn.disabled = !isUnlocked;

          let classes = 'bg-zinc-100 text-zinc-400 border-black/40 cursor-not-allowed';
          if (isCurrent) {
            classes = `${room.accentClass} border-black shadow-bauhausSm cursor-pointer`;
          } else if (isUnlocked) {
            classes = 'bg-white text-black border-black hover:bg-sun cursor-pointer';
          }

          btn.className = `px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase border-2 transition ${classes}`;
          btn.textContent = `${room.shortLabel} ${isUnlocked ? (isCurrent ? '■' : '✓') : '🔒'}`;

          btn.addEventListener('click', () => {
            if (isUnlocked) AppController.selectRoom(idx);
          });

          tracker.appendChild(btn);
        });
      },

      renderSasSection(state) {
        const section = document.getElementById('sas-ia-section');
        if (state.sasValidated) {
          section.classList.add('hidden');
          return;
        }
        section.classList.remove('hidden');

        const challenge = MuseumConfig.sasChallenges[state.captchaIndex];
        document.getElementById('captcha-challenge-label').textContent = challenge.label;
        document.getElementById('captcha-question-text').textContent = challenge.prompt;

        const grid = document.getElementById('captcha-options-grid');
        grid.innerHTML = '';

        const palettes = [
          'bg-cobalt text-white',
          'bg-sun text-black',
          'bg-coral text-white',
          'bg-white text-black',
        ];

        challenge.options.forEach((opt, idx) => {
          const selected = state.selectedCaptchaOption === opt.value;
          const basePalette = palettes[idx % palettes.length];
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `p-3.5 text-left font-mono text-xs sm:text-sm font-bold border-2 border-black transition cursor-pointer flex items-start justify-between gap-2 ${basePalette} ${
            selected ? 'ring-4 ring-black shadow-bauhausSm' : 'hover:opacity-90'
          }`;

          btn.innerHTML = `
            <span class="leading-snug">${opt.label}</span>
            <span class="shrink-0 px-1.5 py-0.5 text-[10px] border border-current">${selected ? 'ACTIF' : 'OPTER'}</span>
          `;

          btn.addEventListener('click', () => {
            AppController.selectCaptchaOption(opt.value);
          });

          grid.appendChild(btn);
        });
      },

      renderMuseumSection(state) {
        const section = document.getElementById('museum-escape-section');
        if (!state.sasValidated) {
          section.classList.add('hidden');
          return;
        }
        section.classList.remove('hidden');

        const room = MuseumConfig.rooms[state.currentRoomIndex];
        const unlockedCount = state.unlockedRooms.filter(Boolean).length;
        const allUnlocked = unlockedCount === MuseumConfig.rooms.length;
        const nextIdx = state.currentRoomIndex + 1;
        const hasNext = nextIdx < MuseumConfig.rooms.length;

        const eraBadge = document.getElementById('room-era-badge');
        eraBadge.textContent = room.era;
        eraBadge.className = `font-mono text-xs font-bold uppercase px-2.5 py-0.5 border-2 border-black ${room.accentClass}`;

        document.getElementById('room-status-badge').textContent = allUnlocked
          ? 'EXPÉDITION COMPLÈTE'
          : state.unlockedRooms[nextIdx]
          ? 'SALLE SUIVANTE OUVERTE'
          : 'ENIGME ACTIVE';

        document.getElementById('room-main-title').textContent = room.title;
        document.getElementById('room-curatorial-note').textContent = room.curatorialNote;
        document.getElementById('room-unlocked-counter').textContent = `SALLES : ${unlockedCount} / 4`;
        document.getElementById('room-cards-count').textContent = `${room.inventions.length} INVENTIONS`;

        const clueBtn = document.getElementById('btn-toggle-clues');
        clueBtn.textContent = state.highlightClues
          ? 'Indices mis en évidence ✓'
          : 'Mettre en évidence les indices';

        this.renderInventionsCards(room, state.highlightClues);

        document.getElementById('keypad-room-tag').textContent = hasNext
          ? `SAS SALLE ${room.number} → 0${nextIdx + 1}`
          : 'VERROU FINAL • 2046';

        document.getElementById('room-puzzle-prompt').textContent = room.riddlePrompt;

        const validateBtn = document.getElementById('btn-validate-room-code');
        if (!hasNext) {
          validateBtn.textContent = allUnlocked
            ? 'Archive 2046 Déverrouillée ✓'
            : 'Valider le code final →';
        } else {
          validateBtn.textContent = state.unlockedRooms[nextIdx]
            ? `Salle 0${nextIdx + 1} Déverrouillée ✓`
            : `Déverrouiller Salle 0${nextIdx + 1} →`;
        }

        const hintBox = document.getElementById('puzzle-hint-box');
        if (state.showPuzzleHint) {
          hintBox.textContent = `Indice : ${room.hintText}`;
          hintBox.classList.remove('hidden');
        } else {
          hintBox.classList.add('hidden');
        }

        this.renderKeypad(state.keypadInput);

        const pct = Math.round((unlockedCount / MuseumConfig.rooms.length) * 100);
        document.getElementById('expedition-percent-label').textContent = `${pct}% (${unlockedCount}/4)`;
        document.getElementById('expedition-progress-bar').style.width = `${pct}%`;

        const finalArchive = document.getElementById('grand-archive-2046');
        if (allUnlocked) {
          finalArchive.classList.remove('hidden');
        } else {
          finalArchive.classList.add('hidden');
        }
      },

      renderInventionsCards(room, highlightClues) {
        const grid = document.getElementById('inventions-cards-grid');
        grid.innerHTML = '';

        const topBorders = ['border-t-8 border-t-cobalt', 'border-t-8 border-t-sun', 'border-t-8 border-t-coral', 'border-t-8 border-t-black'];

        room.inventions.forEach((inv, idx) => {
          const article = document.createElement('article');
          article.className = `bg-white border-2 border-black ${topBorders[idx % topBorders.length]} shadow-bauhaus p-4 sm:p-5 flex flex-col justify-between gap-4`;

          const clueBoxClass = highlightClues
            ? 'bg-sun text-black border-2 border-black font-bold'
            : 'bg-zinc-100 text-zinc-900 border border-black/40';

          article.innerHTML = `
            <div>
              <div class="flex items-center justify-between gap-2 mb-2.5">
                <span class="font-mono text-xs font-bold px-2.5 py-0.5 bg-black text-sun">
                  ${inv.year}
                </span>
                <span class="font-mono text-[11px] font-bold uppercase">
                  ${inv.codeRef} • ${inv.theme}
                </span>
              </div>
              <h3 class="font-display text-lg sm:text-xl leading-snug mb-2">
                ${inv.title}
              </h3>
              <p class="text-xs sm:text-sm text-zinc-800 leading-relaxed">
                ${inv.description}
              </p>
            </div>
            <div class="p-2.5 font-mono text-xs transition ${clueBoxClass}">
              <span class="block text-[10px] uppercase opacity-75">${inv.clueTag}</span>
              <span>${inv.clueText}</span>
            </div>
          `;

          grid.appendChild(article);
        });
      },

      renderKeypad(keypadInput) {
        const slots = [0, 1, 2, 3].map((i) => keypadInput[i] ?? '_');
        document.getElementById('keypad-screen-value').textContent = slots.join(' ');

        const keypadGrid = document.getElementById('mechanical-keypad-grid');
        keypadGrid.innerHTML = '';

        const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
        keys.forEach((key) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.textContent = key;

          let btnStyle = 'bg-white text-black hover:bg-sun';
          if (key === 'C') btnStyle = 'bg-coral text-white hover:bg-black';
          if (key === '⌫') btnStyle = 'bg-sun text-black hover:bg-cobalt hover:text-white';

          btn.className = `py-2.5 font-mono text-base font-bold border-2 border-black shadow-bauhausSm active:translate-x-[1px] active:translate-y-[1px] transition cursor-pointer ${btnStyle}`;
          btn.addEventListener('click', () => AppController.pressKeypadKey(key));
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
        BauhausRenderer.renderAll(this.state);
      },

      selectCaptchaOption(value) {
        this.state.selectedCaptchaOption = value;
        document.getElementById('captcha-answer-input').value = value;
        StateStore.save(this.state);
        BauhausRenderer.renderSasSection(this.state);
      },

      nextCaptchaChallenge() {
        this.state.captchaIndex = (this.state.captchaIndex + 1) % MuseumConfig.sasChallenges.length;
        this.state.selectedCaptchaOption = '';
        document.getElementById('captcha-answer-input').value = '';
        document.getElementById('captcha-feedback').classList.add('hidden');
        StateStore.save(this.state);
        BauhausRenderer.renderSasSection(this.state);
      },

      async verifySasCaptcha() {
        const inputEl = document.getElementById('captcha-answer-input');
        const answer = inputEl.value.trim() || this.state.selectedCaptchaOption;
        const challenge = MuseumConfig.sasChallenges[this.state.captchaIndex];
        const feedbackEl = document.getElementById('captcha-feedback');

        if (!answer) {
          this.showFeedback(feedbackEl, 'Sélectionnez une option ou saisissez une valeur.', false);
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
          BauhausRenderer.renderHeader(this.state);
          setTimeout(() => {
            BauhausRenderer.renderAll(this.state);
          }, 400);
        } else {
          this.showFeedback(feedbackEl, result.message, false);
          const box = document.getElementById('captcha-box');
          box.classList.remove('bauhaus-shake');
          void box.offsetWidth;
          box.classList.add('bauhaus-shake');
        }
      },

      bypassSasForTest() {
        this.state.sasValidated = true;
        StateStore.save(this.state);
        BauhausRenderer.renderAll(this.state);
      },

      selectRoom(roomIndex) {
        if (!this.state.unlockedRooms[roomIndex]) return;
        this.state.currentRoomIndex = roomIndex;
        this.state.keypadInput = [];
        this.state.showPuzzleHint = false;
        document.getElementById('keypad-feedback').classList.add('hidden');
        StateStore.save(this.state);
        BauhausRenderer.renderAll(this.state);
      },

      toggleCluesHighlight() {
        this.state.highlightClues = !this.state.highlightClues;
        StateStore.save(this.state);
        BauhausRenderer.renderMuseumSection(this.state);
      },

      togglePuzzleHint() {
        this.state.showPuzzleHint = !this.state.showPuzzleHint;
        StateStore.save(this.state);
        BauhausRenderer.renderMuseumSection(this.state);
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
        BauhausRenderer.renderKeypad(this.state.keypadInput);
      },

      async validateRoomCode() {
        const feedbackEl = document.getElementById('keypad-feedback');
        const code = this.state.keypadInput.join('');

        if (code.length < 4) {
          this.showFeedback(feedbackEl, 'Entrez 4 chiffres sur le clavier avant de valider.', false);
          return;
        }

        const room = MuseumConfig.rooms[this.state.currentRoomIndex];
        const result = await ExpressApiClient.unlockRoom(room.id, code);

        if (result.unlocked) {
          const nextIdx = this.state.currentRoomIndex + 1;
          if (nextIdx < MuseumConfig.rooms.length) {
            this.state.unlockedRooms[nextIdx] = true;
            this.state.keypadInput = [];
            this.state.showPuzzleHint = false;
            this.showFeedback(feedbackEl, `${result.message} Passage à la ${MuseumConfig.rooms[nextIdx].title}.`, true);
            StateStore.save(this.state);
            BauhausRenderer.renderHeader(this.state);
            setTimeout(() => {
              this.state.currentRoomIndex = nextIdx;
              document.getElementById('keypad-feedback').classList.add('hidden');
              StateStore.save(this.state);
              BauhausRenderer.renderAll(this.state);
            }, 500);
          } else {
            this.state.unlockedRooms[this.state.currentRoomIndex] = true;
            this.state.keypadInput = [];
            this.showFeedback(feedbackEl, `${result.message} Grande Archive 2046 ouverte !`, true);
            StateStore.save(this.state);
            BauhausRenderer.renderAll(this.state);
            document.getElementById('grand-archive-2046').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        } else {
          this.state.keypadInput = [];
          StateStore.save(this.state);
          BauhausRenderer.renderKeypad(this.state.keypadInput);
          this.showFeedback(feedbackEl, result.message, false);

          const panel = document.getElementById('keypad-panel');
          panel.classList.remove('bauhaus-shake');
          void panel.offsetWidth;
          panel.classList.add('bauhaus-shake');
        }
      },

      resetProgression() {
        StateStore.clear();
        this.state = StateStore.createInitialState();
        document.getElementById('captcha-answer-input').value = '';
        document.getElementById('captcha-feedback').classList.add('hidden');
        document.getElementById('keypad-feedback').classList.add('hidden');
        BauhausRenderer.renderAll(this.state);
      },

      showFeedback(el, message, isSuccess) {
        el.textContent = message;
        el.classList.remove('hidden');
        el.className = `mt-3 p-3 font-mono text-xs font-bold border-2 border-black ${
          isSuccess ? 'bg-emeraldBauhaus text-black' : 'bg-coral text-white'
        }`;
      },
    };

    window.addEventListener('DOMContentLoaded', () => {
      AppController.init();
    });