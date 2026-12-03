tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        void: '#0B0F17',
        slateCutaway: '#101724',
        paper: '#F4F1EA',
        paperAlt: '#E7E2D5',
        sun: '#FACC15',
        cobalt: '#1D4ED8',
        coral: '#EF4444',
        emeraldStamp: '#16A34A',
      },
      boxShadow: {
        brutal: '6px 6px 0px #000000',
        brutalSm: '3px 3px 0px #000000',
        brutalLg: '8px 8px 0px #000000',
      },
    },
  },
};