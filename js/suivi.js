/**
 * Suivi du joueur : file d'évènements à envoyer au back end et façade sur Joueur / Wrapped / Api.
 * Chargé après stockage.js, api.js, joueur.js, progression.js et wrapped.js.
 * Un autre module peut ajouter ses évènements avec Suivi.noter('type', 'salle', { ... }).
 */
const Suivi = (() => {
  const CLE_FILE = 'museum_2046_envois';
  const LOT = 50;
  const MAXIMUM = 500; // au-delà, les évènements les plus anciens sont oubliés
  let envoi = null;

  function identifier(infos = {}) {
    const fiche = Joueur.identifier(infos);
    noter('joueur_identifie', null, { pseudo: fiche.pseudo });
    return fiche;
  }

  function noter(type, salle = null, donnees = {}) {
    const file = Stockage.lire(CLE_FILE, []);
    file.push({
      id: Joueur.genererUuid(),
      joueur: Joueur.id(),
      type,
      salle,
      le: new Date().toISOString(),
      donnees,
    });
    Stockage.ecrire(CLE_FILE, file.slice(-MAXIMUM));
    envoyer();
  }

  // Envoie la file par lots. Un évènement ne la quitte qu'après un « 2xx » : le serveur peut
  // donc le recevoir deux fois, et doit l'ignorer grâce à son « id ».
  function envoyer() {
    const url = Api.adresse('evenements', { joueur: Joueur.id() });
    if (!url) return Promise.resolve(false);
    if (envoi) return envoi;
    const lot = Stockage.lire(CLE_FILE, []).slice(0, LOT);
    if (!lot.length) return Promise.resolve(true);

    const { id, pseudo } = Joueur.lire();
    const cfg = Api.config();
    const contenu = { joueur: { id, pseudo }, evenements: lot };
    const corps = cfg.corps ? cfg.corps(contenu) : contenu;

    envoi = Api.requete(url, { methode: 'POST', corps, keepalive: true })
      .then((res) => res.ok, () => false)
      .then((recu) => {
        envoi = null;
        if (!recu) return false;
        const partis = new Set(lot.map((evenement) => evenement.id));
        Stockage.ecrire(CLE_FILE, Stockage.lire(CLE_FILE, []).filter((evenement) => !partis.has(evenement.id)));
        return envoyer();
      });
    return envoi;
  }

  document.addEventListener('musee:suivi', (e) => noter(e.detail.type, e.detail.salle, e.detail.donnees));
  window.addEventListener('online', envoyer);
  envoyer();

  return {
    joueur: Joueur.lire,
    identifier,
    noter,
    envoyer,
    resume: Wrapped.resume,
    wrapped: () => Wrapped.charger(envoyer),
    adresse: Api.adresse,
    entetes: Api.entetes,
  };
})();
