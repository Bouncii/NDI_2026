/**
 * Réglages du back end. Tant que « api » est vide, le musée joue avec les textes de js/salles.js,
 * rien n'est envoyé : les évènements attendent dans le navigateur. Voir BACKEND.md.
 */
window.MUSEE_CONFIG = {
  api: '', // ex. '/api' (même serveur) ou 'http://localhost:3000/api'
  // Dans une route : {id} (1 à 5) pour une salle ; {joueur} ; pour le code {code}, {enigme},
  // {salle} (« room-01 ») ou {numero} (« 01 »).
  routes: {
    salle: '/room/{id}', // GET : l'énigme et les inventions d'une salle, créées en base
    deverrouiller: '/check_enigma?id_enigma={enigme}&code={code}', // vérification d'un code
    evenements: '/jeu/evenements', // POST : les évènements de la partie
    wrapped: '/jeu/joueurs/{joueur}/wrapped', // GET : récapitulatif de fin
    // Routes optionnelles pour brancher le reste du back end (laisser null tant qu'elles ne sont pas prêtes) :
    inscription: null, // ex. '/users' (POST { pseudo, email })
    solde: null, // ex. '/users/{joueur}' (GET -> { sold })
    cartes: null, // ex. '/users/{joueur}/cards' (GET -> { cards })
    acheter: null, // ex. '/users/{joueur}/buy' (POST { invention_id })
    finirSalle: null, // ex. '/room/{numero}/finish' (POST { user_id, code })
    gambling: null, // ex. '/gambling/jouer' (POST { joueur, jeu, mise, pari })
  },
  methodeVerification: 'GET', // ou 'POST' avec { code, joueur, id_enigma }
  delaiRequeteMs: 5000,
  entetes: {}, // en-têtes ajoutés à chaque requête, ex. un jeton
  corps: null, // fonction (lot) => ce que le serveur attend pour les évènements
  adapterContenu: null, // fonction ({ salles }) => salles au format de js/salles.js
  // La boutique (js/magasin.js) : bons gagnés par énigme (comme dev_backend), prix d'une carte.
  boutique: { primeEnigme: 300, prixCarte: 250 },
  pages: { jeux: 'gambling.html' }, // la page de jeux de l'équipe
};
