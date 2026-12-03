/**
 * Configuration esthétique Pop-Musée Bauhaus
 * Fond blanc pur (#FFFFFF), aplats primaires (bleu cobalt, jaune, corail),
 * traits noirs francs et ombres géométriques nettes.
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
        cobalt: '#1D4ED8',
        sun: '#FACC15',
        coral: '#EF4444',
        emeraldBauhaus: '#10B981',
      },
      boxShadow: {
        bauhaus: '6px 6px 0px #000000',
        bauhausSm: '3px 3px 0px #000000',
        bauhausLg: '10px 10px 0px #000000',
      },
    },
  },
};