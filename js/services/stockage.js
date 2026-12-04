/**
 * Accès centralisé à localStorage et sessionStorage, avec repli en mémoire
 * si le stockage du navigateur est indisponible ou bloqué.
 */
const Stockage = (() => {
  const memoireLocale = new Map();
  const memoireSession = new Map();

  function lireDans(storage, memoire, cle, defaut = null) {
    try {
      const brut = storage.getItem(cle);
      return brut === null ? defaut : (JSON.parse(brut) ?? defaut);
    } catch (_err) {
      return memoire.has(cle) ? memoire.get(cle) : defaut;
    }
  }

  function ecrireDans(storage, memoire, cle, valeur) {
    memoire.set(cle, valeur);
    try {
      storage.setItem(cle, JSON.stringify(valeur));
    } catch (_err) {
      // Stockage indisponible : la valeur reste en mémoire le temps de la page.
    }
  }

  function supprimerDans(storage, memoire, cle) {
    memoire.delete(cle);
    try {
      storage.removeItem(cle);
    } catch (_err) {
      // Idem.
    }
  }

  return {
    lire: (cle, defaut = null) => lireDans(window.localStorage, memoireLocale, cle, defaut),
    ecrire: (cle, valeur) => ecrireDans(window.localStorage, memoireLocale, cle, valeur),
    supprimer: (cle) => supprimerDans(window.localStorage, memoireLocale, cle),
    lireSession: (cle, defaut = null) => lireDans(window.sessionStorage, memoireSession, cle, defaut),
    ecrireSession: (cle, valeur) => ecrireDans(window.sessionStorage, memoireSession, cle, valeur),
    supprimerSession: (cle) => supprimerDans(window.sessionStorage, memoireSession, cle),
  };
})();
