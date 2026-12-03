# NDI_2026 : loader « Litha Espresso »

Un indicateur de chargement en fenêtre modale : une machine à café remplit un verre pendant que la page charge.

HTML, CSS et JavaScript, sans dépendance. Ouvrez `index.html` dans un navigateur pour la démo.

## L'utiliser

```html
<link rel="stylesheet" href="loader/popup.css">
<link rel="stylesheet" href="loader/machine.css">
<script src="loader/machine.js"></script>
<script src="loader/litha-loader.js"></script>
```

```js
const cafe = LithaLoader.open();
cafe.setProgress(40); // 0 à 100
cafe.finish();        // remplit le verre, affiche « prêt », puis ferme
```

| Appel | Effet |
|---|---|
| `LithaLoader.open()` | ouvre la popup ; si elle est déjà ouverte, rend la même |
| `setProgress(n)` | indique la progression, de 0 à 100 |
| `finish()` | équivaut à `setProgress(100)` |
| `close()` | ferme tout de suite |
| `closed` | promesse : `true` si le café était prêt, `false` si la popup a été fermée avant |

Sans `setProgress`, le verre monte seul jusqu'à 90 % au maximum et attend `finish()`.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `loader/litha-loader.js` | la popup et la progression |
| `loader/popup.css` | l'apparence de la fenêtre |
| `loader/machine.js` | le dessin SVG (`window.LithaMachine`) |
| `loader/machine.css` | les animations du dessin |
| `index.html`, `demo.js` | la démo |

## Le lien entre le dessin et la logique

La logique pose deux valeurs sur la popup (`.litha`), le dessin s'en sert :

- `data-etat` : `chauffe`, `extraction` ou `pret` ;
- `--progress` : de 0 (verre vide) à 1 (verre plein).

`window.LithaMachine` contient le SVG sous forme de texte. Classes convenues : `.voyant`, `.filet`, `.cafe`, `.mousse`, `.vapeur`. Tant que `machine.js` est absent, un dessin provisoire s'affiche.
