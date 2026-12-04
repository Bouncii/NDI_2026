/**
 * Contenu des 5 salles : c'est ici qu'on change les textes, les fiches et les codes.
 * Avec un back end, ce que la base fournit les remplace (js/contenu.js) ; ceci reste le secours.
 * Salles 01 à 04 reprises de la maquette 2 ; salle 05 : la nôtre.
 */
const SALLES = Object.freeze([
  {
    id: 'room-01',
    number: '01',
    era: '2006–2016',
    title: 'Salle 01 : L\'Éveil Connecté & Génétique',
    shortLabel: 'S01 • 06–16',
    curatorialNote:
      'Première décennie d\'observation : l\'informatique mobile devient tactile, la biologie moléculaire gagne en précision et les constellations miniatures se multiplient.',
    riddlePrompt:
      'Composez le code à 4 chiffres à partir des indices d\'archive : [Dernier chiffre de 2007] + [3e chiffre de 2012] + [Nombre de guides ARN notés] + [Écart 2012 − 2007].',
    hintText: '2007 → "7" | 2012 (3e chiffre) → "1" | guides ARN → "2" | 2012 − 2007 → "5" => Code : 7125.',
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
        clueDetail: '3e chiffre de 2012 = 1 • 2 guides ARN identifiés',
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
  {
    id: 'room-05',
    number: '05',
    era: '2046 → 2026',
    title: 'Salle 05 : La Mémoire s\'Efface',
    shortLabel: 'S05 • RETOUR',
    curatorialNote:
      'Dernière salle : le retour vers 2026 commence et les dates quittent votre mémoire. Les salles précédentes restent ouvertes si un souvenir vous échappe.',
    riddlePrompt:
      'Tournez chaque souvenir jusqu\'à pouvoir lire son énigme, puis composez l\'année au clavier.',
    // Pas de code unique ici : une année par souvenir (scène 3D de scene-enigme.js).
    mecanique: 'souvenirs',
    inventions: [
      {
        annee: '2007',
        enigme: 'Je tiens dans la poche et on me touche du doigt. En quelle année suis-je arrivé ?',
        salleSource: '01',
        year: '20??',
        ref: 'INV-??-A',
        category: 'SOUVENIR',
        title: 'Smartphone Multi-Touch Grand Public',
        description: 'Des doigts qui glissent sur un écran de poche. La date, elle, a disparu.',
        clueTag: 'INDICE [1/4]',
        clueDetail: 'Retrouvez son année en salle 01',
      },
      {
        annee: '2023',
        enigme: 'Je lis, je regarde et j\'écris du code. En quelle année suis-je devenu copilote ?',
        salleSource: '02',
        year: '20??',
        ref: 'INV-??-B',
        category: 'SOUVENIR',
        title: 'Modèles Multimodaux & Copilotes Techniques',
        description: 'Une machine qui répond avec du texte, des images et du code. Depuis quand ?',
        clueTag: 'INDICE [2/4]',
        clueDetail: 'Retrouvez son année en salle 02',
      },
      {
        annee: '2029',
        enigme: 'Je garde l\'énergie du quartier grâce au sodium. En quelle année ?',
        salleSource: '03',
        year: '20??',
        ref: 'INV-??-C',
        category: 'SOUVENIR',
        title: 'Batteries Sodium-Ion & Stockage Local',
        description: 'De l\'énergie gardée près de chez soi, avec du sodium. L\'année vous échappe.',
        clueTag: 'INDICE [3/4]',
        clueDetail: 'Retrouvez son année en salle 03',
      },
      {
        annee: '2041',
        enigme: 'Je calcule en quantique et je corrige mes erreurs. En quelle année ?',
        salleSource: '04',
        year: '20??',
        ref: 'INV-??-D',
        category: 'SOUVENIR',
        title: 'Calcul Quantique Tolérant aux Fautes',
        description: 'Un calculateur qui corrige ses propres erreurs. Le millésime s\'est effacé.',
        clueTag: 'INDICE [4/4]',
        clueDetail: 'Retrouvez son année en salle 04',
      },
    ],
  },
]);
