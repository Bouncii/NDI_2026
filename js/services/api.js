/**
 * Client HTTP centralisé pour le back end (voir js/config.js et BACKEND.md).
 * Toutes les requêtes vers le serveur passent par ici.
 */
const Api = (() => {
  const DELAI_DEFAUT = 5000;
  const CLE_SESSION = 'museum_2046_session'; // écrite par js/services/compte.js

  function config() {
    return window.MUSEE_CONFIG ?? {};
  }

  function jeton() {
    const session = Stockage.lire(CLE_SESSION, null);
    return typeof session?.token === 'string' && session.token ? session.token : null;
  }

  function entetes(supplement = {}) {
    const auth = jeton() ? { Authorization: `Bearer ${jeton()}` } : {};
    return { ...(config().entetes ?? {}), ...auth, ...supplement };
  }

  function disponible() {
    return Boolean(config().api);
  }

  // Construit l'URL d'une route de config.js, ou null si le back end / la route n'est pas configuré.
  function adresse(nom, valeurs = {}) {
    const cfg = config();
    const route = cfg.routes?.[nom];
    if (!cfg.api || !route) return null;
    return cfg.api + route.replace(/\{(\w+)\}/g, (_m, cle) => encodeURIComponent(valeurs[cle] ?? ''));
  }

  async function requete(url, { methode = 'GET', corps = null, headers = {}, delai, keepalive = false } = {}) {
    const ms = delai ?? config().delaiRequeteMs ?? DELAI_DEFAUT;
    const options = {
      method: methode,
      headers: entetes(corps !== null ? { 'Content-Type': 'application/json', ...headers } : headers),
      cache: 'no-store',
      keepalive,
    };
    if (AbortSignal.timeout && ms > 0) options.signal = AbortSignal.timeout(ms);
    if (corps !== null) options.body = typeof corps === 'string' ? corps : JSON.stringify(corps);

    const avecJeton = Boolean(jeton());
    const reponse = await fetch(url, options);
    // Session refusée par le serveur (expirée ou effacée) : js/services/compte.js reconnecte.
    if (reponse.status === 401 && avecJeton) {
      document.dispatchEvent(new CustomEvent('musee:session-expiree'));
    }
    let donnees = null;
    try {
      const brut = await reponse.text();
      if (brut) donnees = JSON.parse(brut);
    } catch (_err) {
      // Réponse vide ou non JSON.
    }
    return { ok: reponse.ok, status: reponse.status, donnees, reponse };
  }

  function get(nom, valeurs = {}, options = {}) {
    const url = adresse(nom, valeurs);
    if (!url) return Promise.resolve(null);
    return requete(url, { ...options, methode: 'GET' });
  }

  function post(nom, corps, valeurs = {}, options = {}) {
    const url = adresse(nom, valeurs);
    if (!url) return Promise.resolve(null);
    return requete(url, { ...options, methode: 'POST', corps });
  }

  return { config, jeton, entetes, disponible, adresse, requete, get, post };
})();
