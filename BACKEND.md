# Brancher le back end

Le musée fonctionne sans serveur. Tant que `api` est vide dans `js/config.js`, il joue avec les textes
de `js/salles.js`, rien n'est demandé ni envoyé, et les évènements attendent dans le navigateur.

**Pour brancher** : mettre `api: '/api'` (même origine que le site) ou
`api: 'http://localhost:3000/api'` dans `js/config.js`.

## Réglages (`js/config.js`)

| Clé | Rôle |
| --- | --- |
| `api` | Base de toutes les routes |
| `routes.salle` | `GET`, l'énigme et les inventions d'une salle |
| `routes.deverrouiller` | `GET`, vérification d'un code |
| `routes.evenements` | `POST`, les évènements de la partie |
| `routes.wrapped` | `GET`, récapitulatif de fin |
| `routes.inscription`, `solde`, `cartes`, `acheter`, `finirSalle`, `gambling` | Routes optionnelles (`null` par défaut) prêtes à être activées |
| `methodeVerification` | `'GET'`, ou `'POST'` avec `{ code, joueur, id_enigma }` |
| `delaiRequeteMs` | Délai maximal d'une requête `Api` (5000 ms par défaut) |
| `entetes` | En-têtes ajoutés à chaque requête. Ce fichier est public : pas de secret |
| `corps` | Fonction qui transforme le lot d'évènements, si le serveur attend un autre format |
| `adapterContenu` | Fonction `({ salles }) => salles` au format de `js/salles.js`, si les réponses changent de forme |

## Architecture découpée pour le back end

Les appels serveur, le stockage navigateur et les vues sont séparés afin de brancher les routes dans `js/config.js` sans toucher aux composants visuels :

| Couche / Fichier | Rôle |
| --- | --- |
| `js/services/stockage.js` (`Stockage`) | Accès unifié à `localStorage` et `sessionStorage` avec repli mémoire |
| `js/services/api.js` (`Api`) | Client HTTP unique (`adresse`, `requete`, `get`, `post`, en-têtes, timeout) |
| `js/services/joueur.js` (`Joueur`) | Identité UUID (`museum_2046_joueur`), `identifier()`, hook `enregistrer()` (`routes.inscription`) |
| `js/services/enigme.js` (`EnigmeService`) | Vérification de code (`routes.deverrouiller`) et des souvenirs de la salle 05 |
| `js/services/wrapped.js` (`Wrapped`) | Calcul local + fusion serveur (`routes.wrapped`) |
| `js/services/navigation.js` (`Navigation`) | Mémoire des retours vers le jeu (`index.html`) et la salle d'énigme (`salle.html`) |
| `js/suivi.js` (`Suivi`) | File d'évènements par lots (`routes.evenements`) |
| `js/contenu.js` (`Contenu`) | Chargement des salles depuis `routes.salle` |
| `js/magasin.js` (`Magasin`) | Solde (`ndi-bons`), classeur (`ndi-carnet`), achats et synchro (`routes.solde`, `cartes`, `acheter`) |
| `js/gambling/service.js` (`GamblingService`) | Logique des tirages, partage du solde via `Magasin`, et hooks `routes.gambling` (`/games/slot`, `/games/wheel`, `/games/roulette`) |
| `js/gambling/presse.js`, `roue.js`, `cylindre.js` | Interface et rendu canvas des 3 mini-jeux (découpés de `gambling.js`) |
| `js/salle/chrono.js`, `clavier.js` | Chronomètre et digicode extraits de `js/main.js` |
| `js/accueil/tableau.js`, `galerie.js` | Tableau de bord et vue 3D extraits de `js/accueil.js` |

Les routes se renomment librement. `{id}` vaut 1 à 5 pour la route des salles ; la route du code
accepte `{enigme}`, `{code}`, `{salle}` (`room-01`), `{numero}` (`01`) et `{joueur}`.

## 1. Les textes créés en base : `GET /room/{id}`

La salle 1 en base est la salle 01 du musée, et ainsi de suite jusqu'à 5. Une requête par salle, à
l'ouverture de chaque page.

```json
{
  "id": 1,
  "enigma": { "id": 7, "description": "Composez le code : [Premier] + [Deuxième] + [Troisième] + [Quatrième]" },
  "inventions": [
    { "id": 11, "name": "Smartphone", "description": "…", "annee": "2007-01-01", "image": null, "room_id": 1 }
  ]
}
```

### Salles 01 à 04

| En base | À l'écran |
| --- | --- |
| `enigma.description` | L'énigme, en 3D et en texte. Avec **quatre passages entre crochets**, un par chiffre, elle s'affiche en quatre lignes ; sinon en un paragraphe |
| `enigma.id` | Envoyé à la vérification du code |
| `inventions[].name` | Titre de la fiche et de l'exposition |
| `inventions[].annee` | Année affichée |
| `inventions[].description` | Texte de la fiche |

- Les inventions remplacent les quatre fiches **dans l'ordre de leur `id`**. Avec moins de quatre, les
  fiches locales restantes demeurent ; au-delà de quatre, elles sont ignorées.
- La base n'a ni catégorie, ni phrase d'indice par fiche, ni indice d'énigme : quand le titre ou
  l'énigme change, ces textes locaux sont masqués.
- `inventions[].image` n'est pas encore affichée.

### Salle 05

| En base | À l'écran |
| --- | --- |
| `inventions[].name` | Titre du souvenir |
| `inventions[].description` | La question du souvenir |
| `inventions[].annee` | La réponse à composer |

L'année doit être **exposée dans l'une des salles 01 à 04**, sinon le joueur ne peut pas la retrouver :
le souvenir est alors ignoré et le souvenir local reste. La salle 05 est vérifiée dans le navigateur.

### Secours

- `404` (salle absente de la base), panne ou délai de 3 secondes : la salle garde ses textes **et son
  code** locaux. Rien n'est mis en cache.
- `<` et `>` sont remplacés par `‹` et `›` : le HTML venu de la base n'est jamais interprété.
- Les textes longs rétrécissent dans la 3D. Rester sous 60 caractères pour un `name` et 400 pour une
  énigme, pour qu'ils restent confortables à lire.

### Créer une salle

Aucune route ne crée de ligne dans `room` : pour l'instant, il faut passer par SQL.

```sql
INSERT INTO enigma (description, code) VALUES ('… [a] + [b] + [c] + [d]', '1234');
INSERT INTO room (id, enigma_id) VALUES (1, LAST_INSERT_ID());
INSERT INTO inventions (name, description, annee, room_id) VALUES ('…', '…', '2007-01-01', 1);

-- La salle 05 n'a pas d'énigme, mais sa ligne doit exister.
INSERT INTO room (id, enigma_id) VALUES (5, NULL);
```

## 2. Vérifier un code : `GET /check_enigma?id_enigma=7&code=1234`

Réponse attendue : `{ "valid": true }` (`unlocked` est aussi accepté, `message` est facultatif).

- Seules les énigmes **venues de la base** sont vérifiées par le serveur. Les énigmes locales le sont
  dans le navigateur.
- La route des salles n'envoie pas le code : si le serveur tombe entre l'affichage et la validation, le
  joueur voit « Le serveur ne répond pas », sans erreur comptée. Au rechargement, il retrouve l'énigme
  locale.
- `user_id` n'est pas envoyé : les joueurs sont anonymes (UUID) et le serveur attend un entier. Au commit
  `9c56b31`, la route le lit mais ne s'en sert pas.

## 3. Les évènements : `POST /jeu/evenements`

```json
{
  "joueur": { "id": "5f3f144e-192a-4bd2-8d6c-0b7442774eb0", "pseudo": null },
  "evenements": [
    {
      "id": "a3c1e0b2-7a55-4f0e-9d2b-1c6f4e8a9b10",
      "joueur": "5f3f144e-192a-4bd2-8d6c-0b7442774eb0",
      "type": "salle_resolue",
      "salle": "room-01",
      "le": "2026-12-04T00:41:07.512Z",
      "donnees": { "essai": 1, "dureeMs": 84213, "erreurs": 2, "indiceVu": false, "meilleurMs": 84213 }
    }
  ]
}
```

Attendu du serveur :

- Répondre `2xx` une fois le lot enregistré. Le contenu de la réponse n'est pas lu.
- **Ignorer un `id` déjà reçu** (clé unique) : un lot peut arriver deux fois.
- Ne pas refuser tout un lot pour un évènement mal formé : sans `2xx`, le navigateur renvoie le même
  lot indéfiniment et la file reste bloquée. Mieux vaut écarter l'évènement et répondre `2xx`.
- Se fier à `evenement.joueur` : si l'identifiant change, les évènements en attente gardent l'ancien.
- `le` est une date ISO en UTC (avec `Z`) : la convertir avant de l'écrire dans un `DATETIME` MySQL.

Envoi : à chaque évènement, au chargement d'une page et au retour du réseau, par lots de 50. La file
garde 500 évènements au plus ; au-delà, les plus anciens sont perdus.

### Types

| `type` | `salle` | `donnees` | Quand |
| --- | --- | --- | --- |
| `salle_ouverte` | `room-0N` | `essai`, `tempsMs` | à chaque affichage de la salle, rechargement compris |
| `code_refuse` | `room-0N` | `essai`, `erreurs`, `tempsMs` | mauvais code ou mauvaise année |
| `indice_lu` | `room-0N` | `essai`, `tempsMs` | première lecture de l'indice, par essai |
| `souvenir_retabli` | `room-05` | `essai`, `numero` (0 à 3), `tempsMs` | un souvenir sauvé |
| `salle_resolue` | `room-0N` | `essai`, `dureeMs`, `erreurs`, `indiceVu`, `meilleurMs` | salle terminée |
| `carte_achetee` | `room-0N` | `carte`, `prix` | achat à la boutique |
| `salle_rejouee` | `room-0N` | `essai` (le nouveau) | bouton « Rejouer » |
| `partie_reinitialisee` | `null` | vide | tout est effacé, `essai` repart à 1 |
| `joueur_identifie` | `null` | `pseudo` | appel à `Suivi.identifier` |

### Les temps

- `tempsMs` et `dureeMs` sont en millisecondes, pour l'essai en cours.
- Le chronomètre ne tourne que lorsque la page de la salle est visible. La tour et les étages ne sont
  pas comptés.
- Pour le wrapped, le temps de résolution d'une salle est le `dureeMs` de sa **première**
  `salle_resolue`.
- Tout est mesuré dans le navigateur : un joueur peut tricher. Pour un classement, ne pas s'y fier.

## 4. Le joueur

Un UUID est créé à la première visite et gardé dans le navigateur (`museum_2046_joueur`). Il n'y a ni
compte ni adresse e-mail : un autre navigateur donne un autre joueur.

Pour un écran de connexion ou un sas d'entrée, sur une page qui charge `suivi.js` :

```js
Suivi.identifier({ pseudo: 'Ada' });              // garde l'UUID, ajoute un pseudo
Suivi.identifier({ id: 'id-du-serveur' });        // remplace l'identifiant
Suivi.noter('captcha_reussi', null, { essais: 2 }); // ajoute un évènement à la file
```

## 5. Le wrapped : `GET /jeu/joueurs/{joueur}/wrapped`

`await Suivi.wrapped()` renvoie le récapitulatif calculé par le navigateur et, si la route répond
`2xx`, ajoute son JSON (format libre) sous la clé `serveur`.

| Champ local | Contenu |
| --- | --- |
| `joueur` | `id`, `pseudo`, `creeLe` |
| `sallesResolues`, `sallesTotal` | avancement |
| `tempsDeResolutionMs` | somme des premiers temps de résolution |
| `tempsTotalMs` | tout le temps passé dans les salles, rejeux compris |
| `erreurs`, `indicesLus` | totaux |
| `plusRapide`, `plusLongue` | numéro de salle, ou `null` |
| `salles[]` | `id`, `numero`, `titre`, `resolue`, `premierTempsMs`, `meilleurTempsMs`, `tempsTotalMs`, `essais`, `erreurs`, `indicesLus`, `ouverteLe`, `resolueLe` |

**L'écran du wrapped n'existe pas encore** : seules les données sont prêtes.

## 6. La boutique et le classeur

**Un seul fichier à changer : `js/magasin.js`.** Les pages (`js/boutique.js`, `js/classeur.js`, les
pupitres en 3D et `js/gambling/service.js`) ne lisent les bons et les cartes qu'à travers lui.
Tant que les routes optionnelles (`solde`, `cartes`, `acheter`) valent `null` dans `js/config.js`,
tout reste géré dans le navigateur.

| Fichier | Rôle |
| --- | --- |
| `js/magasin.js` | Les données : bons, cartes en vente, achats, gains, synchro serveur |
| `boutique.html` + `boutique.css` + `js/boutique.js` | La page boutique (habillage `gambling_dev`, cartes du musée) |
| `classeur.html` + `boutique.css` + `js/classeur.js` | La page classeur (habillage `gambling_dev`, cartes rangées par étage) |
| `gambling.html`, `gambling.css`, `gambling.js` + `js/gambling/*` | La salle des jeux découpée en service + 3 modules, avec boutons de retour et solde partagé |

Réglages dans `js/config.js` : `boutique.primeEnigme` (300), `boutique.prixCarte` (250), `pages.jeux`.
Un `price` supérieur à 0 sur une invention de la base remplace le prix par défaut.

### Dans le navigateur

| Clé | Contenu |
| --- | --- |
| `ndi-bons` | Le solde, partagé avec la page de jeux (50 au départ) |
| `ndi-carnet` | `{ "carnet": [{ id, titre, annee, description, quantite }] }` |
| `museum_2046_primes` | Salles déjà récompensées |

### Correspondance avec `dev_backend` (lue au commit `9c56b31`)

| `js/magasin.js` | Route |
| --- | --- |
| cartes possédées | `GET /api/users/{id}/cards` |
| `acheter(id)` | `POST /api/users/{id}/buy` avec `{ "invention_id": 11 }` |
| gain d'une énigme | `POST /api/room/{n}/finish` avec `{ "user_id", "code" }` |
| `solde()` | **Pas de route** pour un joueur : ajouter `GET /api/users/{id}` |

**Ce qui bloque avant de brancher :**

1. Le serveur attend un identifiant de joueur **entier**. Le musée n'a qu'un UUID, et `POST /api/users`
   demande un e-mail et un pseudo : il faut un écran d'inscription, ou que le serveur accepte l'UUID.
2. `inventions.price` vaut 0 par défaut : à renseigner.
3. `room/{n}/finish` refuse la salle 05, qui n'a pas d'énigme en base.
4. Les cartes sont identifiées par leur référence (`INV-06-A`) tant que la base ne fournit pas les
   inventions, puis par leur `id` : des cartes achetées avant ne seront plus reconnues.

### La salle des jeux

- En mode local, la page passe désormais par `GamblingService` (`js/gambling/service.js`) et `Magasin`
  (`ndi-bons`), ce qui garantit un solde partagé avec la boutique. Côté serveur, les routes écrites à
  côté (`routes/gamblingRoutes.js`) utilisent un en-tête `x-player-id` et un stock en mémoire,
  **séparé de `users.sold`** : il faudra un seul solde.
- Deux boutiques existent côté serveur : `POST /api/store/buy` (une carte au hasard, 250) et
  `POST /api/users/{id}/buy` (une carte choisie). Le musée suit la seconde.
- Le rechargement sur retour arrière navigateur (`pageshow`) et la synchronisation entre onglets
  (`storage`) sont désormais gérés dans `gambling.js`.
- Pour brancher `routes/gamblingRoutes.js`, renseigner `routes.gambling` dans `js/config.js` (ex. `'/gambling'`).

## État de la branche `dev_backend`

Relue au commit `9c56b31`, non modifiée et non lancée.

1. `errors.middleware.js` : une erreur sans `statusCode` (base de données, par exemple) donne
   `res.status(undefined)`. Utiliser `err.statusCode ?? 500`.
2. **Accès ouvert à tous** : aucune route ne demande d'authentification. `GET /api/users` donne les
   e-mails, et `PATCH /api/users/{id}/sold` permet à n'importe qui de changer n'importe quel solde.
3. Les scripts de `db/init` ne tournent que sur un volume MySQL neuf. Pour créer les nouvelles tables
   sur un volume existant, les exécuter à la main (`docker compose down -v` marche aussi, mais **efface
   les données**).
4. Aucune route ne reçoit encore les évènements ni le temps de jeu.
5. `package.json` contient `cord`, qui n'est importé nulle part (sans doute une faute de frappe pour
   `cors`, déjà présent) : `npm uninstall cord`.
