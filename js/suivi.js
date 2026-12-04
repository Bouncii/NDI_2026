/**
 * Suivi du joueur : identifiant, évènements à envoyer au back end et récapitulatif de fin.
 * Chargé après config.js, salles.js et progression.js. Sans serveur, tout reste en local.
 * Un autre module peut ajouter ses évènements avec Suivi.noter('type', 'salle', { ... }).
 */
const Suivi = (() => {
  const CLE_JOUEUR = 'museum_2046_joueur';
  const CLE_FILE = 'museum_2046_envois';
  const LOT = 50;
  const MAXIMUM = 500; // au-delà, les évènements les plus anciens sont oubliés
  const config = { api: '', routes: {}, entetes: {}, corps: null, ...window.MUSEE_CONFIG };
  const memoire = new Map();
  let envoi = null;

  function lire(cle, defaut) {
    try {
      return JSON.parse(localStorage.getItem(cle)) ?? defaut;
    } catch (_err) {
      return memoire.get(cle) ?? defaut;
    }
  }

  function garder(cle, valeur) {
    memoire.set(cle, valeur);
    try {
      localStorage.setItem(cle, JSON.stringify(valeur));
    } catch (_err) {
      // Stockage indisponible : tout reste en mémoire le temps de la page.
    }
  }

  // randomUUID manque sur les pages servies en http simple.
  const identifiant = () => crypto.randomUUID?.()
    ?? '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (
      Number(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(c) / 4)))
    ).toString(16));

  function joueur() {
    let fiche = lire(CLE_JOUEUR, null);
    if (!fiche?.id) {
      fiche = { id: identifiant(), pseudo: null, creeLe: new Date().toISOString() };
      garder(CLE_JOUEUR, fiche);
    }
    return fiche;
  }

  // Pour le futur écran de connexion (ou le sas) : Suivi.identifier({ id, pseudo }).
  function identifier({ id, pseudo } = {}) {
    const fiche = { ...joueur() };
    if (id) fiche.id = String(id);
    if (pseudo !== undefined) fiche.pseudo = pseudo;
    garder(CLE_JOUEUR, fiche);
    noter('joueur_identifie', null, { pseudo: fiche.pseudo });
    return fiche;
  }

  // Adresse d'une route de config.js, ou null s'il n'y a pas de back end.
  function adresse(nom, valeurs = {}) {
    const route = config.routes[nom];
    if (!config.api || !route) return null;
    return config.api + route.replace(/\{(\w+)\}/g, (_m, cle) => encodeURIComponent(valeurs[cle] ?? ''));
  }

  function noter(type, salle = null, donnees = {}) {
    const file = lire(CLE_FILE, []);
    file.push({ id: identifiant(), joueur: joueur().id, type, salle, le: new Date().toISOString(), donnees });
    garder(CLE_FILE, file.slice(-MAXIMUM));
    envoyer();
  }

  // Envoie la file par lots. Un évènement ne la quitte qu'après un « 2xx » : le serveur peut
  // donc le recevoir deux fois, et doit l'ignorer grâce à son « id ».
  function envoyer() {
    const url = adresse('evenements', { joueur: joueur().id });
    if (!url) return Promise.resolve(false);
    if (envoi) return envoi;
    const lot = lire(CLE_FILE, []).slice(0, LOT);
    if (!lot.length) return Promise.resolve(true);

    const { id, pseudo } = joueur();
    const contenu = { joueur: { id, pseudo }, evenements: lot };
    envoi = fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...config.entetes },
      body: JSON.stringify(config.corps ? config.corps(contenu) : contenu),
      keepalive: true, // l'envoi se termine même si l'on change de page
    })
      .then((reponse) => reponse.ok, () => false)
      .then((recu) => {
        envoi = null;
        if (!recu) return false;
        const partis = new Set(lot.map((evenement) => evenement.id));
        garder(CLE_FILE, lire(CLE_FILE, []).filter((evenement) => !partis.has(evenement.id)));
        return envoyer();
      });
    return envoi;
  }

  // Le récapitulatif de fin, calculé avec ce que le navigateur connaît.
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
      joueur: joueur(),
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

  // Récapitulatif local, complété par celui du serveur quand il existe.
  async function wrapped() {
    const local = resume();
    const url = adresse('wrapped', { joueur: local.joueur.id });
    if (!url) return local;
    try {
      await envoyer();
      const reponse = await fetch(url, { headers: config.entetes });
      if (reponse.ok) return { ...local, serveur: await reponse.json() };
    } catch (_err) {
      // Serveur injoignable : le récapitulatif local suffit.
    }
    return local;
  }

  document.addEventListener('musee:suivi', (e) => noter(e.detail.type, e.detail.salle, e.detail.donnees));
  window.addEventListener('online', envoyer);
  envoyer();

  return { joueur, identifier, noter, envoyer, resume, wrapped, adresse, entetes: () => config.entetes };
})();
