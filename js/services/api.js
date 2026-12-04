/**
 * Client HTTP centralisé pour le back end (voir js/config.js et BACKEND.md).
 * Toutes les requêtes vers le serveur passent par ici.
 */
const Api = (() => {
  const DELAI_DEFAUT = 5000;

  function config() {
    return window.MUSEE_CONFIG ?? {};
  }

  function entetes(supplement = {}) {
    return { ...(config().entetes ?? {}), ...supplement };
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

    const reponse = await fetch(url, options);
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

  return { config, entetes, disponible, adresse, requete, get, post };
})();
