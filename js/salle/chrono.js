/**
 * Chronomètre d'une salle : ne tourne que lorsque la page est visible.
 * Chargé après progression.js.
 */
const ChronoSalle = (() => {
  function creer(salleId, elementChrono, onRetour = null) {
    let depuis = null;

    function demarrer() {
      if (!document.hidden) depuis = performance.now();
    }

    function compter() {
      if (depuis === null) return;
      const maintenant = performance.now();
      Progression.ajouterTemps(salleId, maintenant - depuis);
      depuis = maintenant;
    }

    function arreter() {
      compter();
      depuis = null;
    }

    function afficher() {
      if (elementChrono) elementChrono.textContent = Progression.format(Progression.lire(salleId).tempsMs);
    }

    document.addEventListener('visibilitychange', () => (document.hidden ? arreter() : demarrer()));
    window.addEventListener('pagehide', arreter);
    window.addEventListener('pageshow', (evenement) => {
      if (!evenement.persisted) return;
      demarrer();
      if (typeof onRetour === 'function') onRetour();
    });

    const intervalle = setInterval(() => {
      compter();
      afficher();
    }, 500);

    return {
      demarrer,
      compter,
      arreter,
      afficher,
      detruire: () => clearInterval(intervalle),
    };
  }

  return { creer };
})();
