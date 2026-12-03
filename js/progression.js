/**
 * Progression du joueur, partagée par l'accueil et les salles (localStorage).
 * Chargé après salles.js.
 */
const Progression = (() => {
  const CLE = 'museum_2046_progression_v1';
  let memoire = {};

  const vide = () => ({
    commencee: false,
    resolue: false, // résolue au moins une fois : ouvre la salle suivante
    essaiResolu: false, // l'essai en cours est terminé
    tempsMs: 0, // durée de l'essai en cours
    meilleurMs: null,
    erreurs: 0,
    indiceVu: false,
  });

  function tout() {
    try {
      memoire = JSON.parse(localStorage.getItem(CLE)) ?? {};
    } catch (_err) {
      // Stockage indisponible : la partie reste en mémoire.
    }
    return memoire;
  }

  const lire = (id) => ({ ...vide(), ...tout()[id] });

  function modifier(id, changer) {
    const donnees = tout();
    const salle = { ...vide(), ...donnees[id] };
    changer(salle);
    donnees[id] = salle;
    try {
      localStorage.setItem(CLE, JSON.stringify(donnees));
    } catch (_err) {
      // Idem.
    }
  }

  return {
    lire,
    entrer: (id) => modifier(id, (s) => { s.commencee = true; }),
    ajouterTemps: (id, ms) => modifier(id, (s) => { if (!s.essaiResolu) s.tempsMs += ms; }),
    erreur: (id) => modifier(id, (s) => { s.erreurs += 1; }),
    indice: (id) => modifier(id, (s) => { if (!s.essaiResolu) s.indiceVu = true; }),
    resoudre: (id) => modifier(id, (s) => {
      if (s.essaiResolu) return;
      s.essaiResolu = true;
      s.resolue = true;
      s.meilleurMs = s.meilleurMs === null ? s.tempsMs : Math.min(s.meilleurMs, s.tempsMs);
    }),
    rejouer: (id) => modifier(id, (s) => {
      Object.assign(s, { essaiResolu: false, tempsMs: 0, erreurs: 0, indiceVu: false });
    }),
    reinitialiser() {
      memoire = {};
      try {
        localStorage.removeItem(CLE);
      } catch (_err) {
        // Idem.
      }
    },
    estOuverte: (index) => index === 0 || lire(SALLES[index - 1].id).resolue,
    format(ms) {
      const total = Math.floor(ms / 1000);
      const heures = Math.floor(total / 3600);
      const minutes = Math.floor((total % 3600) / 60);
      const secondes = String(total % 60).padStart(2, '0');
      return heures ? `${heures}:${String(minutes).padStart(2, '0')}:${secondes}` : `${minutes}:${secondes}`;
    },
  };
})();
