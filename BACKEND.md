# Le musée et son back end

`mon-backend` sert tout : le captcha sur `/`, le musée sur `/site/` et l'API sur `/api`.
Le bouton « Accéder au site » du captcha mène au musée (`MAIN_SITE_URL`, `/site/` par défaut).

## Lancer

```bash
cd mon-backend
cp .env.example .env        # mots de passe MySQL, GEMINI_MOCK=1 pour tester sans clé
docker compose up --build   # http://localhost:3000/ (captcha), http://localhost:3000/site/ (musée)
```

Sans Docker : une base MySQL 8 (ou MariaDB) et `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`,
`DB_PASSWORD` dans `.env`, puis `npm install && npm start`.

**La base se met à niveau toute seule au démarrage** (`src/db/migrate.js`) : `db/init/001_schema.sql`
est rejoué (idempotent), les colonnes manquantes sont ajoutées, et `db/init/002_seed.sql` (le contenu
des salles) est rechargé quand sa version (`seed_version`, en bas du fichier) change. Un volume MySQL
existant n'a donc pas besoin d'être effacé.

> Si votre `.env` contient encore `MAIN_SITE_URL=/`, le captcha renvoie sur lui-même : mettre `/site/`.

## Le compte du joueur

Chaque page du musée demande un compte (`compte.html` : inscription ou connexion), puis ramène à la
page demandée. Le compte garde les salles terminées, les bons et les cartes : on retrouve sa partie sur
n'importe quel navigateur.

- Mots de passe hachés (scrypt), sessions de 30 jours : seul le SHA-256 du jeton est en base (`sessions`).
- Le jeton est envoyé par `js/services/api.js` (`Authorization: Bearer …`). Un `401` renvoie vers
  `compte.html`.
- Un autre compte qui se connecte sur le même navigateur efface la partie locale du précédent.
- Les comptes du seed (Simon, Alice, Bob) n'ont pas de mot de passe : ils ne peuvent pas se connecter.

## Routes

`🔒` : jeton obligatoire ; `👤` : jeton obligatoire **et** `:id` doit être celui du joueur connecté.

| Route | Rôle |
| --- | --- |
| `POST /api/users` | Inscription `{ email, pseudo, password }` → `201 { user, token }` (50 bons offerts) |
| `POST /api/auth/register` | Alias de la précédente |
| `POST /api/auth/login` | `{ email, password }` → `{ user, token }` |
| `POST /api/auth/logout` 🔒 | Ferme la session |
| `GET /api/auth/me` 🔒 | L'utilisateur connecté |
| `GET /api/users/:id` 👤 | Le joueur (solde : `sold`) |
| `GET /api/users/:id/cards` 👤 | Cartes possédées (inventions) |
| `POST /api/users/:id/buy` 👤 | `{ invention_id }` → `{ new_sold, card }`. Refusé si la salle de la carte n'est pas terminée |
| `PATCH /api/users/:id/sold` 👤 | `{ amount }` : ajuste le solde (le musée ne s'en sert pas) |
| `GET /api/room/:id` | Énigme et inventions d'une salle (sans le code) |
| `GET /api/check_enigma?id_enigma=&code=` | `{ valid }` |
| `POST /api/room/:id/finish` 🔒 | `{ code }` (salle 05 : `{ annees: [...] }`) → `+300` bons une seule fois, `{ new_sold }` |
| `GET /api/check_rooms/:id` 👤 | Salles terminées |
| `GET /api/gambling/state` 🔒 | Solde et mises |
| `POST /api/gambling/games/slot` · `wheel` · `roulette` 🔒 | Tirages sur `users.sold` (roulette : `{ mise, type, valeur }`) |
| `POST /api/jeu/evenements` | Évènements de partie (jeton facultatif) |
| `GET /api/jeu/joueurs/:joueur/wrapped` 👤 | Récapitulatif : salles, temps, cartes, classement |
| `GET/POST/PUT/DELETE /api/inventions`, `/api/enigmas` | Administration du contenu (ouvertes, voir plus bas) |

Les erreurs sont en `{ "error": "message" }`.

## Côté front

| Fichier | Rôle |
| --- | --- |
| `js/config.js` | `api: '/api'` et toutes les routes. `api: ''` : musée hors ligne, sans compte |
| `js/services/compte.js` (`Compte`) | Session, inscription, connexion, garde des pages, `[data-pseudo]`, `[data-deconnexion]` |
| `compte.html` + `js/compte.js` + `css/compte.css` | Page d'inscription et de connexion |
| `js/magasin.js` (`Magasin`) | Solde, cartes, salles terminées lus en base (`Magasin.pret`), achats, fin de salle |
| `js/gambling/service.js` + `js/gambling/page.js` | Les tirages passent par `/api/gambling/games/*` |
| `js/contenu.js` | Textes des salles depuis `GET /room/{id}` (secours : `js/salles.js`) |
| `js/suivi.js` | File d'évènements envoyée à `/api/jeu/evenements` |

Les pages attendent `Magasin.pret` (textes de la base, puis solde, cartes et salles du compte).

### Fin d'une salle

1. Le code est vérifié par `GET /check_enigma` (ou localement si le serveur ne répond pas).
2. La page envoie `POST /room/{n}/finish` : le serveur revérifie le code, note la salle et crédite
   300 bons. Salle 05 : les quatre années des souvenirs, et les salles 01 à 04 doivent être terminées.
3. Serveur injoignable : la fin est gardée (`museum_2046_fins_en_attente`) et renvoyée au prochain
   chargement de page.

## Le contenu des salles

`db/init/002_seed.sql` reprend **exactement** les textes de `js/salles.js` (énigmes, codes, 16 cartes à
250 bons, 4 souvenirs de la salle 05). Si les textes changent dans l'un, les changer dans l'autre puis
augmenter `seed_version` : le serveur rechargera le contenu au prochain démarrage.

- Salle 05 : pas d'énigme (`enigma_id` NULL) ; ses inventions sont les souvenirs (`description` = la
  question, `annee` = la réponse). L'année doit être exposée dans l'une des salles 01 à 04.
- Une énigme de la base différente du texte local masque l'indice local ; garder `[a] + [b] + [c] + [d]`
  pour l'affichage en quatre lignes.

## Évènements (`POST /api/jeu/evenements`)

Format inchangé (`{ joueur, evenements: [{ id, joueur, type, salle, le, donnees }] }`). Le serveur :
ignore un `id` déjà reçu, écarte un évènement mal formé sans refuser le lot, rattache l'évènement au
compte seulement si `evenement.joueur` est l'id du joueur connecté, et recalcule `users.time_total`
(somme des premières résolutions de chaque salle, en secondes). Ces temps sont mesurés dans le
navigateur : ne pas s'y fier pour un classement sérieux.

## Points ouverts

- `GET /api/users` liste encore tous les comptes avec leur e-mail, et `/api/inventions`, `/api/enigmas`
  (dont `GET /api/enigmas/:id`, qui renvoie le code) ne demandent aucune authentification.
- `PATCH /api/users/:id/sold` permet à un joueur connecté de modifier son propre solde.
- `test-server.mjs` et `local-test-server.mjs` (serveurs de test sans base) ne connaissent pas les
  comptes : pour eux, mettre `api: ''` dans `js/config.js`.
