// Dessin SVG de la machine à café Litha Espresso (DA Crème, Espresso & Vert #165C2E).
// Utilisé par litha-loader.js via window.LithaMachine2D et animé par machine.css.
window.LithaMachine2D = `
<svg class="litha-machine" viewBox="0 0 260 220" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="litha-verre-clip">
      <path d="M107 137 L153 137 L146 184 Q145 186 142 186 L118 186 Q115 186 114 184 Z" />
    </clipPath>
  </defs>

  <!-- Ombre portée au sol -->
  <ellipse cx="130" cy="197" rx="84" ry="8" fill="#e5d3bc" />

  <!-- Grains de café décoratifs -->
  <g class="grain grain-1" transform="translate(36 142) rotate(-22)">
    <ellipse cx="0" cy="0" rx="7" ry="4.8" fill="#4b2a1e" stroke="#241410" stroke-width="1.8" />
    <path d="M-5 0 Q0 -2 5 0" fill="none" stroke="#cfa978" stroke-width="1.2" stroke-linecap="round" />
  </g>
  <g class="grain grain-2" transform="translate(222 128) rotate(24)">
    <ellipse cx="0" cy="0" rx="7" ry="4.8" fill="#4b2a1e" stroke="#241410" stroke-width="1.8" />
    <path d="M-5 0 Q0 -2 5 0" fill="none" stroke="#cfa978" stroke-width="1.2" stroke-linecap="round" />
  </g>

  <!-- Vapeur ondulée à gauche -->
  <g class="vapeur">
    <path class="vapeur-brin vapeur-1" d="M96 154 C74 142, 70 120, 84 104 C94 92, 82 80, 74 74" />
    <path class="vapeur-brin vapeur-2" d="M94 146 C80 134, 80 116, 90 105 C98 96, 90 86, 84 82" />
  </g>

  <!-- Trémie à grains (haut de la machine) -->
  <rect x="92" y="16" width="52" height="22" rx="3" fill="#faefe0" stroke="#241410" stroke-width="2.5" />
  <path d="M94 28 Q106 23 118 27 Q130 22 142 28 L142 37 L94 37 Z" fill="#4b2a1e" />
  <rect x="90" y="12" width="56" height="6" rx="2" fill="#2e1712" stroke="#241410" stroke-width="2.5" />

  <!-- Réservoir latéral droit -->
  <rect x="144" y="16" width="42" height="22" rx="3" fill="#e5c799" stroke="#241410" stroke-width="2.5" />
  <rect x="144" y="12" width="44" height="6" rx="2" fill="#2e1712" stroke="#241410" stroke-width="2.5" />

  <!-- Corps principal arrière (espresso foncé) -->
  <path d="M90 38 H184 Q194 38 194 48 V186 Q194 194 186 194 H76 Q68 194 68 186 V178 H164 V92 H90 Z" fill="#2e1712" stroke="#241410" stroke-width="2.5" stroke-linejoin="round" />

  <!-- Zone d'extraction intérieure (crème + ombre dorée) -->
  <rect x="86" y="88" width="78" height="90" fill="#faefe0" stroke="#241410" stroke-width="2.5" />
  <path d="M138 88 H164 V178 H120 Z" fill="#e8c99b" />

  <!-- Buse vapeur à droite -->
  <path d="M150 88 V138" stroke="#241410" stroke-width="5.5" stroke-linecap="round" />
  <path d="M150 88 V138" stroke="#e8d5bc" stroke-width="2.5" stroke-linecap="round" />
  <rect x="146" y="126" width="8" height="15" rx="2.5" fill="#faefe0" stroke="#241410" stroke-width="2.2" />

  <!-- Tête / Bandeau de commande + liseré vert Litha -->
  <rect x="76" y="38" width="94" height="50" rx="10" fill="#faefe0" stroke="#241410" stroke-width="2.5" />
  <rect x="77.5" y="81" width="91" height="5.5" rx="2" fill="var(--litha-accent, #165C2E)" />

  <!-- Écran digital -->
  <rect x="108" y="47" width="30" height="16" rx="3" fill="#3b312d" stroke="#241410" stroke-width="2.2" />
  <line x1="115" y1="60" x2="122" y2="50" stroke="rgba(255,255,255,0.22)" stroke-width="2.5" stroke-linecap="round" />
  <line x1="124" y1="60" x2="129" y2="52" stroke="rgba(255,255,255,0.14)" stroke-width="2" stroke-linecap="round" />

  <!-- Boutons latéraux -->
  <circle cx="91" cy="52" r="5" fill="#e5c799" stroke="#241410" stroke-width="2" />
  <polygon points="91,49.5 88.5,53.5 93.5,53.5" fill="#241410" />
  <circle cx="91" cy="69" r="5" fill="#e5c799" stroke="#241410" stroke-width="2" />
  <polygon points="91,71.5 88.5,67.5 93.5,67.5" fill="#241410" />
  <circle cx="154" cy="52" r="5" fill="var(--litha-accent, #165C2E)" stroke="#241410" stroke-width="2" />
  <circle cx="154" cy="69" r="5" fill="#e5c799" stroke="#241410" stroke-width="2" />

  <!-- 3 voyants sous l'écran -->
  <circle class="voyant voyant-1" cx="113" cy="73" r="3" stroke="#241410" stroke-width="1.8" />
  <circle class="voyant voyant-2" cx="123" cy="73" r="3" stroke="#241410" stroke-width="1.8" />
  <circle class="voyant voyant-3" cx="133" cy="73" r="3" stroke="#241410" stroke-width="1.8" />

  <!-- Porte-filtre et double bec -->
  <rect x="114" y="88" width="32" height="13" rx="3" fill="#cfa978" stroke="#241410" stroke-width="2.2" />
  <rect x="86" y="91" width="30" height="7" rx="3.5" fill="#2e1712" stroke="#241410" stroke-width="2.2" />
  <path d="M123 101 V110 M137 101 V110" stroke="#241410" stroke-width="4" stroke-linecap="round" />
  <path d="M123 101 V110 M137 101 V110" stroke="#cfa978" stroke-width="1.8" stroke-linecap="round" />

  <!-- Filets d'écoulement du café -->
  <g class="filet">
    <line class="filet-jet" x1="123" y1="112" x2="123" y2="184" />
    <line class="filet-jet" x1="137" y1="112" x2="137" y2="184" />
    <line class="filet-reflet" x1="123" y1="112" x2="123" y2="184" />
    <line class="filet-reflet" x1="137" y1="112" x2="137" y2="184" />
  </g>

  <!-- Anse de la tasse -->
  <path d="M150 144 C166 144, 166 172, 148 172" fill="none" stroke="#241410" stroke-width="6.5" stroke-linecap="round" />
  <path d="M150 144 C166 144, 166 172, 148 172" fill="none" stroke="#faefe0" stroke-width="2.5" stroke-linecap="round" />

  <!-- Liquide multicouche + mousse chantilly/crema dans le verre -->
  <g clip-path="url(#litha-verre-clip)">
    <g class="liquide">
      <rect class="cafe" x="104" y="168" width="52" height="20" fill="#e3c298" />
      <rect class="cafe-mid" x="104" y="152" width="52" height="17" fill="#a66a41" />
      <rect class="cafe-top" x="104" y="140" width="52" height="13" fill="#5a311e" />
      <g class="mousse">
        <path d="M104 142 Q114 134 124 138 Q131 129 139 137 Q148 134 156 142 L156 146 L104 146 Z" fill="#fff9f0" stroke="#241410" stroke-width="1.8" />
        <circle cx="122" cy="139" r="1" fill="#cfa978" />
        <circle cx="131" cy="136" r="1.1" fill="#cfa978" />
        <circle cx="139" cy="140" r="1" fill="#cfa978" />
      </g>
    </g>
  </g>

  <!-- Contour du verre en verre transparent -->
  <path d="M105 135 L155 135 L147 185 Q146 188 142 188 L118 188 Q114 188 113 185 Z" fill="rgba(255,255,255,0.14)" stroke="#241410" stroke-width="2.5" stroke-linejoin="round" />
  <path d="M111 142 L116 180" stroke="rgba(255,255,255,0.65)" stroke-width="2.2" stroke-linecap="round" />

  <!-- Base / Bac d'égouttage avec touche verte Litha -->
  <rect x="68" y="186" width="126" height="8" rx="3" fill="#2e1712" stroke="#241410" stroke-width="2.5" />
  <rect x="68" y="178" width="96" height="8" rx="2" fill="#cfa978" stroke="#241410" stroke-width="2.5" />
  <rect x="172" y="188.5" width="14" height="3" rx="1.5" fill="var(--litha-accent, #165C2E)" />
</svg>
`;
