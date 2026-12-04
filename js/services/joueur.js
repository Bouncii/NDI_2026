/**
 * Identité du joueur (UUID local, pseudo, et future liaison avec POST /api/users).
 * Chargé après stockage.js et api.js.
 */
const Joueur = (() => {
  const CLE_JOUEUR = 'museum_2046_joueur';

  // randomUUID manque sur les pages servies en http simple.
  const genererUuid = () => crypto.randomUUID?.()
    ?? '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (
      Number(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(c) / 4)))
    ).toString(16));

  function lire() {
    let fiche = Stockage.lire(CLE_JOUEUR, null);
    if (!fiche?.id) {
      fiche = { id: genererUuid(), pseudo: null, creeLe: new Date().toISOString() };
      Stockage.ecrire(CLE_JOUEUR, fiche);
    }
    return fiche;
  }

  function identifier({ id, pseudo } = {}) {
    const fiche = { ...lire() };
    if (id !== undefined && id !== null && String(id) !== '') fiche.id = String(id);
    if (pseudo !== undefined) fiche.pseudo = pseudo;
    Stockage.ecrire(CLE_JOUEUR, fiche);
    return fiche;
  }

  // Prêt pour un écran d'inscription / connexion côté back end (routes.inscription).
  async function enregistrer({ pseudo, email } = {}) {
    const res = await Api.post('inscription', { pseudo, email });
    if (!res?.ok || !res.donnees) return { ok: false, joueur: lire() };
    const idServeur = res.donnees.id ?? res.donnees.user?.id;
    const fiche = identifier({ id: idServeur, pseudo: pseudo ?? res.donnees.pseudo });
    return { ok: true, joueur: fiche, donnees: res.donnees };
  }

  return {
    lire,
    id: () => lire().id,
    genererUuid,
    identifier,
    enregistrer,
  };
})();
