# Litha Espresso Loader — version 2D

Un indicateur de chargement en fenêtre modale : une machine à café remplit un verre pendant que la page charge.

JavaScript, SVG et CSS, sans dépendance ni framework.

La [version 3D](../litha-loader-3d) est dans le même paquet npm. Toutes les façons d'installer sont dans le [README principal](../README.md).

## Installer

Le paquet est public sur le registre npm : [@xiwawell/litha-espresso-loader](https://www.npmjs.com/package/@xiwawell/litha-espresso-loader).

```
npm install @xiwawell/litha-espresso-loader
```

```js
import LithaLoader from "@xiwawell/litha-espresso-loader";
```

Sans outil de build, avec une simple balise (le style et le dessin sont inclus) :

```html
<script src="https://unpkg.com/@xiwawell/litha-espresso-loader@1.2/dist/litha-loader.js"></script>
```

La variable `LithaLoader` est alors disponible dans la page. Le composant s'utilise dans un navigateur : importé côté serveur, il ne fait rien.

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

`LithaLoader.open(options)` ouvre la popup et rend un objet. Si une popup est déjà ouverte, il rend celle-ci et ignore les options.

| Membre | Effet |
|---|---|
| `setProgress(n)` | donne la progression réelle, de 0 à 100 |
| `finish()` | indique que le chargement est terminé |
| `close()` | ferme tout de suite |
| `closed` | promesse : `true` si le café était prêt, `false` si la popup a été fermée avant |

## Personnaliser

### Options

| Option | Par défaut | Effet |
|---|---|---|
| `titre` | aucun | titre affiché en haut de la fenêtre ; sans lui, « Litha Espresso » est seulement lu par les lecteurs d'écran |
| `boisson` | `"cappuccino"` | `"cappuccino"`, `"espresso"` ou `"long"` ; la liste est dans `LithaLoader.BOISSONS` |
| `humour` | `false` | messages humoristiques pendant le remplissage, ignorés si `messages` est donné |
| `son` | `false` | ambiance sonore ; un bouton dans la fenêtre l'active ou la coupe |
| `couleurs` | aucune | `{ vert, fond, texte }`, où `vert` est la couleur d'accent |
| `messages` | voir ci-dessous | textes affichés ; seuls ceux donnés sont remplacés |
| `fermable` | `true` | `false` retire la croix et ignore la touche Échap |
| `delaiFermeture` | `1600` | durée en millisecondes de l'écran « prêt » |

Les clés de `messages` sont `chauffe`, `coule`, `remplit`, `presque` et `pret`.

```js
LithaLoader.open({
  titre: "Votre commande",
  messages: { pret: "Servez-vous !" },
  fermable: false,
});
```

### Couleurs

Des variables CSS, à poser sur `:root` ou sur un parent de la page :

| Variable | Rôle |
|---|---|
| `--litha-fond` | fond de la fenêtre |
| `--litha-texte` | couleur du texte |
| `--litha-accent` | barre de progression, parties colorées de la machine, contour de focus |
| `--litha-surligne` | badge de la boisson, survol des boutons, métal de la machine |
| `--litha-piste` | fond de la barre et bandeau du haut |
| `--litha-bordure` | bordures et ombre de la fenêtre |
| `--litha-voile` | fond derrière la fenêtre |
| `--litha-rayon` | arrondi de la fenêtre |
| `--litha-police` | police du texte courant |

```css
:root {
  --litha-accent: #1f5fa8;
  --litha-fond: #e6eef8;
}
```

L'habillage suit le Musée des réussites 2046 : papier, encre noire, ombres dures.
Le loader utilise les polices Archivo Black, Space Mono et Inter si la page les
charge, et des polices de secours sinon. Il ne télécharge rien lui-même.

## Accessibilité

- Fenêtre modale native (`<dialog>`), fermable au clavier avec Échap.
- Barre de progression annoncée comme telle, sans valeur quand la durée est inconnue.
- Changements de message annoncés aux lecteurs d'écran.
- `prefers-reduced-motion` : les animations sont coupées, le verre continue de se remplir.
- La fenêtre s'adapte aux petits écrans.

## Développer

La démo est dans `index.html` : ouvrez-le dans un navigateur, aucun serveur n'est nécessaire.

Le paquet npm se construit et se publie **depuis la racine du dépôt**, pas depuis ce dossier. Pour voir son contenu :

```
npm pack --dry-run
```

| Fichier | Rôle |
|---|---|
| `loader/litha-loader.js` | la popup et la progression |
| `loader/popup.css` | l'apparence de la fenêtre et les couleurs réglables |
| `loader/machine.js` | le dessin SVG (`window.LithaMachine`) |
| `loader/machine.css` | les animations du dessin |
| `build.js` | rassemble ces quatre fichiers dans `dist/` |
| `index.html`, `demo.js` | la démo |

La logique et le dessin communiquent par deux valeurs posées sur la popup (`.litha`) : `data-etat` (`chauffe`, `extraction`, `pret`) et `--progress` (de 0 à 1).
