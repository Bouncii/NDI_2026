# Litha Espresso Loader

Un indicateur de chargement en fenêtre modale : une machine à café remplit un verre pendant que la page charge.

JavaScript, SVG et CSS, sans dépendance ni framework.

## Installer

```
npm install @xiwawell/litha-espresso-loader
```

```js
import LithaLoader from "@xiwawell/litha-espresso-loader";
```

Sans outil de build, avec une simple balise (le style et le dessin sont inclus) :

```html
<script src="https://unpkg.com/@xiwawell/litha-espresso-loader"></script>
```

La variable `LithaLoader` est alors disponible dans la page. Le composant s'utilise dans un navigateur : importé côté serveur, il ne fait rien.

## Utiliser

Chargement de durée inconnue : le verre monte lentement, la barre va et vient, aucun pourcentage n'est affiché.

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
| `titre` | `"Litha Espresso"` | titre de la fenêtre |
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
| `--litha-accent` | barre de progression |
| `--litha-piste` | fond de la barre |
| `--litha-voile` | voile derrière la fenêtre |
| `--litha-rayon` | arrondi de la fenêtre |
| `--litha-police` | police |
| `--litha-cafe` | couleur du café |
| `--litha-mousse` | couleur de la mousse |

```css
:root {
  --litha-accent: #2e7d5b;
  --litha-cafe: #6b3f22;
}
```

## Accessibilité

- Fenêtre modale native (`<dialog>`), fermable au clavier avec Échap.
- Barre de progression annoncée comme telle, sans valeur quand la durée est inconnue.
- Changements de message annoncés aux lecteurs d'écran.
- `prefers-reduced-motion` : les animations sont coupées, le verre continue de se remplir.
- La fenêtre s'adapte aux petits écrans.

## Développer

La démo est dans `index.html` : ouvrez-le dans un navigateur, aucun serveur n'est nécessaire.

Pour construire le paquet (`dist/`) et voir son contenu, depuis le dossier `litha-loader/` :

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
