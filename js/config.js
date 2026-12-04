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
  },
  methodeVerification: 'GET', // ou 'POST' avec { code, joueur, id_enigma }
  entetes: {}, // en-têtes ajoutés à chaque requête, ex. un jeton
  corps: null, // fonction (lot) => ce que le serveur attend pour les évènements
  adapterContenu: null, // fonction ({ salles }) => salles au format de js/salles.js
};
