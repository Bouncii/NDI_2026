/**
 * Récapitulatif de fin de partie (wrapped) : calcul local + appel serveur optionnel.
 * Chargé après salles.js, progression.js, joueur.js et api.js.
 */
const Wrapped = (() => {
  function resume() {
    const salles = SALLES.map((salle) => {
      const s = Progression.lire(salle.id);
      const entier = (ms) => (ms === null ? null : Math.round(ms));
      return {
        id: salle.id,
        numero: salle.number,
        titre: salle.title,
        resolue: s.resolue,
        premierTempsMs: entier(s.premierMs),
        meilleurTempsMs: entier(s.meilleurMs),
        tempsTotalMs: entier(s.tempsTotalMs),
        essais: s.essai,
        erreurs: s.erreursTotales,
        indicesLus: s.indicesLus,
        ouverteLe: s.ouverteLe,
        resolueLe: s.resolueLe,
      };
    });
    const somme = (champ) => salles.reduce((total, s) => total + (s[champ] ?? 0), 0);
    const chronometrees = salles.filter((s) => s.premierTempsMs !== null)
      .sort((a, b) => a.premierTempsMs - b.premierTempsMs);
    return {
      joueur: Joueur.lire(),
      sallesResolues: salles.filter((s) => s.resolue).length,
      sallesTotal: salles.length,
      tempsDeResolutionMs: somme('premierTempsMs'),
      tempsTotalMs: somme('tempsTotalMs'),
      erreurs: somme('erreurs'),
      indicesLus: somme('indicesLus'),
      plusRapide: chronometrees[0]?.numero ?? null,
      plusLongue: chronometrees.at(-1)?.numero ?? null,
      salles,
    };
  }

  async function charger(avantRequete = null) {
    const local = resume();
    const url = Api.adresse('wrapped', { joueur: local.joueur.id });
    if (!url) return local;
    try {
      if (typeof avantRequete === 'function') await avantRequete();
      const res = await Api.requete(url);
      if (res.ok && res.donnees !== null) return { ...local, serveur: res.donnees };
    } catch (_err) {
      // Serveur injoignable : le récapitulatif local suffit.
    }
    return local;
  }

  return { resume, charger };
})();
