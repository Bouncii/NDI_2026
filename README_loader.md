# Litha Espresso Loader — NDI_2026 (Branche `Expresso`)

Paquet public sur le registre npm : **[@xiwawell/litha-espresso-loader](https://www.npmjs.com/package/@xiwawell/litha-espresso-loader)**

```bash
npm install @xiwawell/litha-espresso-loader
```

[Installation](#instructions-dinstallation) · [Exemples](#exemples-dutilisation) · [Personnalisation](#possibilités-de-personnalisation)

## Présentation du projet

**Litha Espresso Loader** est un indicateur de chargement animé développé pour la **Nuit de l'Info 2026** : pendant le chargement d'une page ou d'une opération asynchrone, une machine à café prépare la boisson demandée (`cappuccino`, `espresso` ou `long`) jusqu'à son remplissage complet.

Le paquet réunit **deux versions indépendantes**, sans aucune dépendance externe et avec la même API :

| Import | Version | Technologie | Affichage | Taille (compressée) |
| :--- | :--- | :--- | :--- | :--- |
| `@xiwawell/litha-espresso-loader` | [Classique (2D)](https://github.com/Bouncii/NDI_2026/tree/Expresso/litha-loader) | JavaScript + SVG + CSS | Fenêtre modale | 31 Ko (9 Ko) |
| `@xiwawell/litha-espresso-loader/3d` | [3D temps réel](https://github.com/Bouncii/NDI_2026/tree/Expresso/litha-loader-3d) | JavaScript + **WebGL natif** (Z-buffer matériel) + CSS | **Plein écran** (DA Chrono-Musée 2046 + Vert Litha `#165C2E`) | 77 Ko (21 Ko) |

### Points forts de la version 3D (`litha-loader-3d/`)
- **Moteur WebGL natif** (0 librairie externe) : rendu étanche par Z-buffer matériel, contours noirs soudés, verre en shader Fresnel, liquide multicouche dynamique et grains de café 3D sculptés.
- **Caméra interactive** : rotation libre au glisser-déposer et grille architecturale 3D.
- **Léger et optimisé** : 77 Ko brut (21 Ko compressé), ~1,0 Mo de VRAM géométrique, zéro allocation GC par image sur le liquide, `DPR <= 1.5`, pause automatique quand l'onglet est caché et prise en charge de `prefers-reduced-motion`.
- **Ambiance sonore optionnelle** : synthétisée en temps réel via **Web Audio API** (désactivée par défaut).

---

## Instructions d'installation

### Avec npm

Le paquet est public : aucun compte npm n'est nécessaire pour l'installer.

**1. Installer**, dans le dossier de votre projet ([Node.js](https://nodejs.org) requis) :

```bash
npm install @xiwawell/litha-espresso-loader
```

**2. Importer une version**, avec un outil de build (Vite, webpack, etc.). Une page ne doit charger qu'**une** des deux, car elles partagent les mêmes noms de styles :

```js
import LithaLoader from "@xiwawell/litha-espresso-loader";    // popup 2D
// ou
import LithaLoader from "@xiwawell/litha-espresso-loader/3d"; // plein écran 3D
```

**3. Afficher le loader** pendant un chargement :

```js
async function charger() {
  const cafe = LithaLoader.open();
  await chargerLesDonnees(); // votre chargement
  cafe.finish();
}
```

Le style et le dessin sont inclus : aucune feuille CSS à ajouter. Le composant s'utilise dans un navigateur ; importé côté serveur, il ne fait rien. Si WebGL n'est pas disponible, la version 3D garde la barre de progression et les messages, sans la machine.

### Sans outil de build (page HTML simple)

Rien à installer : copiez ceci dans un fichier `essai.html` et ouvrez-le dans un navigateur (connexion internet requise).

```html
<!doctype html>
<meta charset="utf-8">
<script src="https://unpkg.com/@xiwawell/litha-espresso-loader@1.2/dist/litha-loader.js"></script>
<button id="essai">Servir un café</button>
<script>
  document.getElementById("essai").onclick = () => {
    const cafe = LithaLoader.open();
    setTimeout(cafe.finish, 4000); // à la place : la fin de votre chargement
  };
</script>
```

Pour la 3D, remplacez `litha-loader.js` par `litha-loader-3d.js`. La variable `LithaLoader` est disponible dans toute la page. Après un `npm install`, les mêmes fichiers sont aussi dans `node_modules/@xiwawell/litha-espresso-loader/dist/`.

### Voir la démo après installation

Le paquet contient la démo : ouvrez `node_modules/@xiwawell/litha-espresso-loader/index.html` dans un navigateur et choisissez la version 2D ou 3D. Aucun serveur n'est nécessaire.

```powershell
start node_modules\@xiwawell\litha-espresso-loader\index.html
```

*(Cette commande est pour Windows. Sous macOS : `open node_modules/@xiwawell/litha-espresso-loader/index.html` ; sous Linux : `xdg-open` suivi du même chemin.)*

### Depuis les sources

#### 1. Cloner le dépôt (branche `Expresso`)

```bash
git clone --branch Expresso https://github.com/Bouncii/NDI_2026.git
cd NDI_2026
```

#### 2. Tester la démo directement

Ouvrez `index.html`, à la racine, dans un navigateur moderne et choisissez la version 2D ou la version 3D — **aucun serveur ni étape de build n'est nécessaire**.

#### 3. Intégrer dans votre page HTML

Copiez le dossier `loader/` (depuis `litha-loader-3d/` ou `litha-loader/`) dans votre projet, puis incluez les feuilles de style et les scripts :

```html
<link rel="stylesheet" href="loader/popup.css" />
<link rel="stylesheet" href="loader/machine.css" />

<script src="loader/machine.js"></script>
<script src="loader/litha-loader.js"></script>
```

#### 4. Construire le paquet (`dist/`) *(optionnel, nécessite Node.js)*

Depuis la racine du dépôt :

```bash
node build.js
```

Génère dans `dist/`, avec le CSS et le dessin déjà embarqués, `litha-loader.js` et `litha-loader.mjs` (2D), `litha-loader-3d.js` et `litha-loader-3d.mjs` (3D). Les fichiers `.js` sont des scripts globaux, les `.mjs` des modules ES.

---

## Exemples d'utilisation

### Chargement de durée inconnue

Le niveau monte progressivement jusqu'à un plafond automatique en attendant la fin de la tâche :

```js
const cafe = LithaLoader.open();
await chargerLesDonnees();
cafe.finish(); // remplit le verre à 100 %, affiche « prêt », puis ferme
```

### Progression réelle (de 0 à 100)

```js
const cafe = LithaLoader.open({ boisson: "espresso" });
cafe.setProgress(0);
cafe.setProgress(40);
cafe.setProgress(100); // équivaut à finish()
```

### Annulation / fermeture immédiate (ex. erreur réseau)

```js
const cafe = LithaLoader.open();
try {
  await requeteCritique();
  cafe.finish();
} catch (err) {
  cafe.close(); // ferme immédiatement
}
```

### Attendre la fermeture et savoir si le café était prêt

```js
const cafe = LithaLoader.open({ boisson: "cappuccino", humour: true });
const estPret = await cafe.closed;
if (estPret) {
  console.log("Chargement terminé !");
} else {
  console.log("Fermé par l'utilisateur ou annulé.");
}
```

### API de l'objet retourné par `LithaLoader.open(options)`

| Membre | Rôle |
| :--- | :--- |
| `setProgress(n)` | Met à jour la progression réelle (`0` à `100`) |
| `finish()` | Termine le remplissage à `100 %`, passe à l'état `pret` puis ferme |
| `close()` | Ferme immédiatement le loader |
| `closed` | `Promise<boolean>` : `true` si terminé à 100 %, `false` si annulé/fermé avant |

---

## Possibilités de personnalisation

### Options JavaScript (`LithaLoader.open(options)`)

| Option | Valeur par défaut | Effet |
| :--- | :--- | :--- |
| `titre` | aucun | Titre affiché dans la barre supérieure (sinon « Litha Espresso » est réservé aux lecteurs d'écran) |
| `boisson` | `"cappuccino"` | `"cappuccino"`, `"espresso"` ou `"long"` (liste disponible dans `LithaLoader.BOISSONS`) |
| `humour` | `false` | Affiche des messages humoristiques pendant l'extraction (ignoré si `messages` est fourni) |
| `son` | `false` | Active l'ambiance café Web Audio dès l'ouverture (un bouton permet de l'activer/couper) |
| `couleurs` | aucune | `{ vert, fond, texte }` pour personnaliser les couleurs à l'ouverture |
| `messages` | par défaut | Remplace un ou plusieurs textes : `chauffe`, `coule`, `remplit`, `presque`, `pret` |
| `fermable` | `true` | `false` masque le bouton de fermeture et bloque la touche `Échap` |
| `delaiFermeture` | `1600` | Délai en millisecondes avant fermeture après l'état `pret` |

#### Exemple personnalisé complet

```js
LithaLoader.open({
  titre: "Synchronisation des archives",
  boisson: "long",
  humour: false,
  son: true,
  fermable: false,
  delaiFermeture: 1200,
  couleurs: {
    vert: "#165C2E",
    fond: "#F4F1EA",
    texte: "#000000",
  },
  messages: {
    chauffe: "Mise en pression du système…",
    pret: "Archives prêtes !",
  },
});
```

### Variables CSS (`:root` ou conteneur parent)

Les couleurs, contrastes et éléments 3D s'adaptent dynamiquement aux variables CSS suivantes :

| Variable | Version | Rôle |
| :--- | :--- | :--- |
| `--litha-accent` | 2D et 3D | Barre de progression, parties colorées de la machine, voyants |
| `--litha-surligne` | 2D et 3D | Badge de la boisson, survol des boutons, métal de la machine (porte-filtre) |
| `--litha-fond` | 2D et 3D | Fond de la fenêtre (2D), du panneau HUD (3D) |
| `--litha-piste` | 2D et 3D | Fond de la barre de progression |
| `--litha-texte` | 2D et 3D | Couleur du texte |
| `--litha-bordure` | 2D et 3D | Bordures des panneaux et boutons |
| `--litha-cyan` | 3D | Grille architecturale 3D, réservoir d'eau et contour de focus |
| `--litha-voile` | 2D | Fond derrière la fenêtre |
| `--litha-rayon` | 2D | Arrondi de la fenêtre |
| `--litha-police` | 2D | Police du texte courant |

```css
:root {
  --litha-accent: #165C2E;
  --litha-surligne: #FACC15;
  --litha-cyan: #06B6D4;
}
```

---

## Accessibilité

- Fenêtre modale native (`<dialog>`), fermable au clavier avec Échap.
- Barre de progression annoncée comme telle, sans valeur quand la durée est inconnue.
- Changements de message annoncés aux lecteurs d'écran.
- `prefers-reduced-motion` : les animations sont réduites, la progression reste visible.
- La fenêtre s'adapte aux petits écrans.
