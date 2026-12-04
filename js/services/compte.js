/**
 * Compte du joueur : inscription, connexion, déconnexion et garde des pages.
 * Chargé après config.js, stockage.js, api.js et joueur.js, avant les autres modules du musée.
 * Avec un back end (config.api), chaque page du musée demande d'être connecté : sinon, direction
 * compte.html, qui ramène ensuite à la page demandée.
 */
const Compte = (() => {
  const CLE_SESSION = 'museum_2046_session'; // { token, user }
  const CLE_PROPRIETAIRE = 'museum_2046_proprietaire'; // compte à qui appartient la partie locale
  // La partie gardée dans le navigateur : effacée quand un autre compte se connecte.
  const CLES_PARTIE = [
    'museum_2046_progression_v1',
    'ndi-bons',
    'ndi-carnet',
    'museum_2046_primes',
    'museum_2046_fins_en_attente',
  ];

  const page = () => location.pathname.split('/').pop() || 'index.html';
  const pageCompte = () => Api.config().pages?.compte ?? 'compte.html';

  const actif = () => Api.disponible();
  const session = () => {
    const brut = Stockage.lire(CLE_SESSION, null);
    return brut?.token && brut?.user?.id ? brut : null;
  };
  const connecte = () => Boolean(session());
  const utilisateur = () => session()?.user ?? null;

  function ouvrir({ token, user } = {}) {
    if (!token || !user?.id) throw new Error('Réponse du serveur incomplète.');
    const proprietaire = Stockage.lire(CLE_PROPRIETAIRE, null);
    if (String(proprietaire) !== String(user.id)) {
      CLES_PARTIE.forEach((cle) => Stockage.supprimer(cle));
      Stockage.ecrire(CLE_PROPRIETAIRE, String(user.id));
    }
    Stockage.ecrire(CLE_SESSION, { token, user });
    Joueur.identifier({ id: String(user.id), pseudo: user.pseudo });
    return user;
  }

  function fermer() {
    Stockage.supprimer(CLE_SESSION);
  }

  // Message lisible pour une réponse en erreur de l'API.
  function erreur(res, defaut) {
    if (!res) return 'Le serveur n’est pas configuré.';
    const brut = res.donnees?.error;
    const message = typeof brut === 'string' ? brut : brut?.message;
    return message || res.donnees?.message || defaut;
  }

  async function appeler(route, corps, defaut) {
    let res;
    try {
      res = await Api.post(route, corps);
    } catch (_err) {
      return { ok: false, message: 'Serveur injoignable. Réessayez dans un instant.' };
    }
    if (!res?.ok) return { ok: false, message: erreur(res, defaut) };
    try {
      return { ok: true, user: ouvrir(res.donnees) };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  }

  const inscrire = ({ pseudo, email, motDePasse }) => appeler(
    'inscription',
    { pseudo, email, password: motDePasse },
    'Inscription refusée.',
  );

  const connecter = ({ email, motDePasse }) => appeler(
    'connexion',
    { email, password: motDePasse },
    'Connexion refusée.',
  );

  async function deconnecter() {
    try {
      await Api.post('deconnexion', {});
    } catch (_err) {
      // Le jeton local est oublié de toute façon.
    }
    fermer();
    location.href = pageCompte();
  }

  // Vérifie la session auprès du serveur et met à jour le pseudo affiché.
  async function verifier() {
    if (!connecte()) return false;
    try {
      const res = await Api.get('moi');
      if (res?.ok && res.donnees?.id) {
        Stockage.ecrire(CLE_SESSION, { ...session(), user: res.donnees });
        return true;
      }
      return res?.status !== 401;
    } catch (_err) {
      return true; // hors ligne : on garde la session
    }
  }

  function versCompte() {
    const retour = page() + location.search + location.hash;
    location.replace(`${pageCompte()}?retour=${encodeURIComponent(retour)}`);
  }

  // Une page du musée sans session : direction la page de compte.
  function exiger() {
    if (!actif() || connecte() || page() === pageCompte()) return true;
    versCompte();
    return false;
  }

  // Pseudo et bouton de déconnexion dans les pages : [data-pseudo], [data-deconnexion], [data-compte].
  function habiller() {
    const user = utilisateur();
    document.querySelectorAll('[data-compte]').forEach((zone) => {
      zone.hidden = !actif() || !user;
    });
    document.querySelectorAll('[data-pseudo]').forEach((zone) => {
      zone.textContent = user?.pseudo ?? '';
    });
    document.querySelectorAll('[data-deconnexion]').forEach((bouton) => {
      if (bouton.dataset.pret) return;
      bouton.dataset.pret = '1';
      bouton.addEventListener('click', (e) => {
        e.preventDefault();
        deconnecter();
      });
    });
  }

  document.addEventListener('musee:session-expiree', () => {
    if (page() === pageCompte()) return;
    fermer();
    versCompte();
  });

  const autorise = exiger();
  if (autorise) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', habiller);
    else habiller();
    if (actif() && connecte()) verifier().then(habiller);
  }

  return {
    actif,
    connecte,
    utilisateur,
    session,
    inscrire,
    connecter,
    deconnecter,
    verifier,
    habiller,
    autorise,
  };
})();
