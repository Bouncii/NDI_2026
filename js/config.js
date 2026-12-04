/**
 * Réglages du back end (mon-backend, qui sert aussi ces pages sous /site/). Voir BACKEND.md.
 * Avec « api » vide, le musée joue hors ligne avec les textes de js/salles.js : pas de compte,
 * bons et cartes gardés dans le navigateur.
 */
window.MUSEE_CONFIG = {
  api: '/api', // '' pour jouer hors ligne, ou 'http://localhost:3000/api' depuis une autre origine
  // Dans une route : {id} (1 à 5) pour une salle ; {joueur} (id du compte) ; pour le code {code},
  // {enigme}, {salle} (« room-01 ») ou {numero} (« 01 »).
  routes: {
    salle: '/room/{id}', // GET : l'énigme et les inventions d'une salle, créées en base
    deverrouiller: '/check_enigma?id_enigma={enigme}&code={code}', // GET : vérification d'un code
    evenements: '/jeu/evenements', // POST : les évènements de la partie
    wrapped: '/jeu/joueurs/{joueur}/wrapped', // GET : récapitulatif de fin
    // Compte (js/services/compte.js) :
    inscription: '/users', // POST { pseudo, email, password } → { user, token }
    connexion: '/auth/login', // POST { email, password } → { user, token }
    deconnexion: '/auth/logout', // POST
    moi: '/auth/me', // GET → l'utilisateur connecté
    // Boutique, classeur et progression (js/magasin.js) :
    solde: '/users/{joueur}', // GET → { sold }
    cartes: '/users/{joueur}/cards', // GET → [inventions achetées]
    acheter: '/users/{joueur}/buy', // POST { invention_id } → { new_sold, card }
    finirSalle: '/room/{id}/finish', // POST { user_id, code } (salle 05 : { user_id, annees }) → { new_sold }
    sallesTerminees: '/check_rooms/{joueur}', // GET → [{ id }]
    gambling: '/gambling', // POST /gambling/games/slot | wheel | roulette → { ..., money }
  },
  methodeVerification: 'GET', // ou 'POST' avec { code, joueur, id_enigma }
  delaiRequeteMs: 5000,
  entetes: {}, // en-têtes ajoutés à chaque requête (le jeton de session est ajouté automatiquement)
  corps: null, // fonction (lot) => ce que le serveur attend pour les évènements
  adapterContenu: null, // fonction ({ salles }) => salles au format de js/salles.js
  // La boutique (js/magasin.js) : bons gagnés par énigme (comme le serveur), prix d'une carte.
  boutique: { primeEnigme: 300, prixCarte: 250 },
  pages: { jeux: 'gambling.html', compte: 'compte.html' },
};
