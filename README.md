# Musée des Réussites 2046

Application web du musée fictif 2046 réalisée pour la Nuit de l'Info.

Le projet contient :

- une page d'accueil interactive avec le musée et ses salles ;
- des énigmes, une boutique de cartes et des mini-jeux ;
- un compte joueur avec progression et solde ;
- un captcha animé « Inspecteur Turing » ;
- une API Node.js et une base MySQL.

Lien vers le Projet : http://54.37.33.215/

## Lancer avec Docker

Docker est la méthode la plus simple.

```bash
cd mon-backend
cp .env.example .env
docker compose up --build
```

Ouvrir ensuite :

- `http://localhost:3000/` pour le captcha ;
- `http://localhost:3000/site/` pour le musée.

Pour tester le captcha sans clé Gemini, laisser `GEMINI_MOCK=1` dans `mon-backend/.env`.

## Lancer sans Docker

Il faut Node.js 20 ou plus récent et une base MySQL/MariaDB.

```bash
cd mon-backend
cp .env.example .env
npm install
npm start
```

Renseigner les variables `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` et `DB_PASSWORD` dans `.env`.
La base est initialisée et mise à niveau automatiquement au démarrage.

## Serveur de test local

À la racine du projet, un serveur léger permet de tester le front sans Docker :

```bash
npm install
npm run test:local
```

Puis ouvrir `http://localhost:3000`.

## Organisation

- `index.html`, `salle.html`, `boutique.html`, `classeur.html`, `gambling.html`, `compte.html` : pages du musée ;
- `css/` : styles du site ;
- `js/` : navigation, scènes, progression, compte et jeu ;
- `captcha/` : captcha et interrogation de l'inspecteur ;
- `mon-backend/` : API, configuration Docker et base de données ;
- `server/` : moteur des mini-jeux et du magasin ;
- `BACKEND.md` : documentation technique détaillée.
