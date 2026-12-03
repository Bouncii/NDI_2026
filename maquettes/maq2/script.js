/**
 * Configuration des tokens esthétiques Néo-Brutalistes Éditoriaux
 * Fond papier chaud (#F4F1EA), encres noires franches, ombres décalées dures.
 */
tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        display: ['"Archivo Black"', 'Impact', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"Space Mono"', 'monospace'],
      },
      colors: {
        paper: '#F4F1EA',
        paperDark: '#E6E0D2',
        stampRed: '#B91C1C',
        stampAmber: '#FACC15',
        stampGreen: '#15803D',
      },
      boxShadow: {
        brutal: '6px 6px 0px #000000',
        brutalSm: '3px 3px 0px #000000',
        brutalLg: '10px 10px 0px #000000',
      },
    },
  },
};