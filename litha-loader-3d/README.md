# Litha Espresso Loader — version 3D

Un indicateur de chargement en plein écran : une machine à café en 3D remplit un verre pendant que la page charge. La scène pivote au glisser-déposer.

JavaScript, WebGL natif et CSS, sans dépendance ni framework.

La [version 2D](../litha-loader) est dans le même paquet npm. Toutes les façons d'installer sont dans le [README principal](../README.md).

## Installer

Le paquet est public sur le registre npm : [@xiwawell/litha-espresso-loader](https://www.npmjs.com/package/@xiwawell/litha-espresso-loader).

```
npm install @xiwawell/litha-espresso-loader
```

```js
import LithaLoader from "@xiwawell/litha-espresso-loader/3d";
```

Sans outil de build, avec une simple balise (le style et la scène sont inclus) :

```html
<script src="https://unpkg.com/@xiwawell/litha-espresso-loader@1.2/dist/litha-loader-3d.js"></script>
```

La variable `LithaLoader` est alors disponible dans la page. Le composant s'utilise dans un navigateur : importé côté serveur, il ne fait rien. Une page ne doit charger qu'une des deux versions.

Si WebGL n'est pas disponible, la barre de progression et les messages restent affichés, sans la machine.

## Utiliser

Chargement de durée inconnue : le verre monte lentement, la barre affiche des hachures qui défilent, aucun pourcentage n'est affiché.

```js
const cafe = LithaLoader.open();
await chargerLesDonnees();
cafe.finish(); // remplit le verre, affiche « prêt », puis ferme
```

Progression réelle, de 0 à 100 :

```js
const cafe = LithaLoader.open();
cafe.setProgress(0);
cafe.setProgress(40);
cafe.setProgress(100); // équivaut à finish()
```

Arrêter avant la fin, par exemple après une erreur :

```js
cafe.close();
```

## API

`LithaLoader.open(options)` ouvre le loader et rend un objet. S'il est déjà ouvert, l'appel rend l'objet existant et ignore les options.

| Membre | Effet |
|---|---|
| `setProgress(n)` | donne la progression réelle, de 0 à 100 |
| `finish()` | indique que le chargement est terminé |
| `close()` | ferme tout de suite |
| `closed` | promesse : `true` si le café était prêt, `false` si le loader a été fermé avant |

## Personnaliser

### Options

| Option | Par défaut | Effet |
|---|---|---|
| `titre` | aucun | titre affiché dans la barre supérieure ; sans lui, « Litha Espresso » est seulement lu par les lecteurs d'écran |
| `boisson` | `"cappuccino"` | `"cappuccino"`, `"espresso"` ou `"long"` ; la liste est dans `LithaLoader.BOISSONS` |
| `humour` | `false` | messages humoristiques pendant le remplissage, ignorés si `messages` est donné |
| `son` | `false` | ambiance sonore ; un bouton l'active ou la coupe |
| `couleurs` | aucune | `{ vert, fond, texte }`, où `vert` est la couleur d'accent |
| `messages` | voir ci-dessous | textes affichés ; seuls ceux donnés sont remplacés |
| `fermable` | `true` | `false` retire la croix et ignore la touche Échap |
| `delaiFermeture` | `1600` | durée en millisecondes de l'écran « prêt » |

Les clés de `messages` sont `chauffe`, `coule`, `remplit`, `presque` et `pret`.

### Couleurs

Des variables CSS, à poser sur `:root` ou sur un parent de la page :

| Variable | Rôle |
|---|---|
| `--litha-accent` | barre de progression, parties colorées de la machine, voyants |
| `--litha-surligne` | badge de la boisson, survol des boutons, porte-filtre |
| `--litha-cyan` | grille au sol, réservoir d'eau, contour de focus |
| `--litha-fond` | fond du panneau de progression |
| `--litha-piste` | fond de la barre de progression |
| `--litha-texte` | couleur du texte |
| `--litha-bordure` | bordures des panneaux et des boutons |

## Accessibilité

- Fenêtre modale native (`<dialog>`), fermable au clavier avec Échap.
- Barre de progression annoncée comme telle, sans valeur quand la durée est inconnue.
- Changements de message annoncés aux lecteurs d'écran.
- `prefers-reduced-motion` : la scène ne tourne plus, le verre continue de se remplir.

## Développer

La démo est dans `index.html` : ouvrez-le dans un navigateur, aucun serveur n'est nécessaire.

Le paquet npm se construit et se publie **depuis la racine du dépôt**, pas depuis ce dossier.

| Fichier | Rôle |
|---|---|
| `loader/litha-loader.js` | l'ouverture, la progression et les messages |
| `loader/popup.css` | l'apparence et les couleurs réglables |
| `loader/machine.js` | la scène 3D en WebGL (`window.LithaMachine`) |
| `loader/machine.css` | la mise en page de la scène |
| `build.js` | rassemble ces quatre fichiers dans `dist/` |
| `index.html`, `demo.js` | la démo |
