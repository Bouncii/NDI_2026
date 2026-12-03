// Dessin SVG de la machine à café Litha Espresso.
// Utilisé par litha-loader.js via window.LithaMachine et animé par machine.css.
window.LithaMachine = `
<svg class="litha-machine" viewBox="0 0 240 220" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="litha-verre-clip">
      <path d="M93 136 L147 136 L141 188 Q140 190 137 190 L103 190 Q100 190 99 188 Z" />
    </clipPath>
    <linearGradient id="litha-corps" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3c3733" />
      <stop offset="100%" stop-color="#1f1c1a" />
    </linearGradient>
    <linearGradient id="litha-metal" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#9e958c" />
      <stop offset="50%" stop-color="#e5ded5" />
      <stop offset="100%" stop-color="#8c837a" />
    </linearGradient>
  </defs>

  <!-- Grains de café décoratifs -->
  <ellipse class="grain grain-1" cx="30" cy="148" rx="6" ry="4" transform="rotate(-25 30 148)" />
  <ellipse class="grain grain-2" cx="210" cy="136" rx="6" ry="4" transform="rotate(20 210 136)" />

  <!-- Châssis arrière de la machine -->
  <rect x="52" y="64" width="136" height="132" rx="10" fill="#171513" />
  <rect x="64" y="74" width="112" height="118" rx="6" fill="#231f1d" />

  <!-- Tête de la machine -->
  <rect x="38" y="14" width="164" height="60" rx="14" fill="url(#litha-corps)" stroke="rgba(255,255,255,0.12)" stroke-width="1" />
  <rect x="48" y="10" width="144" height="8" rx="4" fill="url(#litha-metal)" />

  <!-- Bandeau vert Litha Espresso + manomètre + voyant -->
  <rect x="56" y="44" width="128" height="4" rx="2" fill="#2e7d5b" />
  <circle cx="120" cy="30" r="9" fill="#141211" stroke="#c89b6e" stroke-width="1.8" />
  <line class="aiguille" x1="120" y1="30" x2="125" y2="25" stroke="#3ea377" stroke-width="1.6" stroke-linecap="round" />
  <circle class="voyant" cx="172" cy="30" r="4.5" />

  <!-- Porte-filtre et double bec -->
  <rect x="96" y="74" width="48" height="14" rx="4" fill="url(#litha-metal)" />
  <rect x="142" y="77" width="44" height="7" rx="3.5" fill="#12100f" stroke="#c89b6e" stroke-width="1" />
  <path d="M113 88 L113 99 Q113 103 116 104 L116 108 M127 88 L127 99 Q127 103 124 104 L124 108" stroke="url(#litha-metal)" stroke-width="3" fill="none" stroke-linecap="round" />

  <!-- Filet d'écoulement du café -->
  <g class="filet">
    <line class="filet-jet" x1="116" y1="109" x2="116" y2="188" />
    <line class="filet-jet" x1="124" y1="109" x2="124" y2="188" />
    <line class="filet-reflet" x1="116" y1="109" x2="116" y2="188" />
    <line class="filet-reflet" x1="124" y1="109" x2="124" y2="188" />
  </g>

  <!-- Vapeur au-dessus du verre -->
  <g class="vapeur">
    <path class="vapeur-brin vapeur-1" d="M104 128 Q100 120 105 113" />
    <path class="vapeur-brin vapeur-2" d="M120 126 Q125 118 119 110" />
    <path class="vapeur-brin vapeur-3" d="M136 128 Q140 120 135 113" />
  </g>

  <!-- Café et mousse (crema) dans le verre -->
  <g clip-path="url(#litha-verre-clip)">
    <g class="liquide">
      <rect class="cafe" x="88" y="138" width="64" height="54" />
      <rect class="mousse" x="88" y="134" width="64" height="6" rx="2" />
    </g>
  </g>

  <!-- Contour du verre et reflet -->
  <path d="M90 134 L150 134 L143 189 Q142 192 138 192 L102 192 Q98 192 97 189 Z" fill="rgba(255,255,255,0.08)" stroke="rgba(43,29,20,0.45)" stroke-width="2" stroke-linejoin="round" />
  <path d="M97 141 L101 184" stroke="rgba(255,255,255,0.45)" stroke-width="2" stroke-linecap="round" />

  <!-- Bac d'égouttage -->
  <rect x="54" y="193" width="132" height="11" rx="4" fill="url(#litha-metal)" />
  <rect x="66" y="193" width="108" height="3" fill="#2a2623" />
</svg>
`;
