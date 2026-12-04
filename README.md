# Litha Espresso Loader — NDI_2026 (Branche `Expresso`)

## Présentation du projet

**Litha Espresso Loader** est un indicateur de chargement animé développé pour la **Nuit de l'Info 2026** : pendant le chargement d'une page ou d'une opération asynchrone, une machine à café prépare la boisson demandée (`cappuccino`, `espresso` ou `long`) jusqu'à son remplissage complet.

Cette branche regroupe **deux versions indépendantes**, sans aucune dépendance externe :

| Dossier | Version | Technologie | Affichage |
| :--- | :--- | :--- | :--- |
| [`litha-loader/`](./litha-loader) | Classique (2D) | JavaScript + SVG + CSS | Fenêtre modale |
| [`litha-loader-3d/`](./litha-loader-3d) | 3D Temps Réel | JavaScript + **WebGL natif** (Z-buffer matériel) + CSS | **Plein écran** (DA Chrono-Musée 2046 + Vert Litha `#165C2E`) |

### Points forts de la version 3D (`litha-loader-3d/`)
- **Moteur WebGL natif** (0 librairie externe) : rendu étanche par Z-buffer matériel, contours noirs soudés, verre en shader Fresnel, liquide multicouche dynamique et grains de café 3D sculptés.
- **Caméra interactive** : rotation libre au glisser-déposer et grille architecturale 3D.
- **Léger et optimisé** : ~50 Ko brut (~12–15 Ko compressé), ~1,0 Mo de VRAM géométrique, zéro allocation GC par image sur le liquide, `DPR <= 1.5`, pause automatique quand l'onglet est caché et prise en charge de `prefers-reduced-motion`.
- **Ambiance sonore optionnelle** : synthétisée en temps réel via **Web Audio API** (désactivée par défaut).

---

## Instructions d'installation

### 1. Cloner le dépôt (branche `Expresso`)

```bash
git clone --branch Expresso https://github.com/Bouncii/NDI_2026.git
cd NDI_2026
```

### 2. Tester la démo directement

Ouvrez `litha-loader-3d/index.html` (ou `litha-loader/index.html`) directement dans un navigateur moderne — **aucun serveur ni étape de build n'est nécessaire**.

### 3. Intégrer dans votre page HTML

Copiez le dossier `loader/` (depuis `litha-loader-3d/` ou `litha-loader/`) dans votre projet, puis incluez les feuilles de style et les scripts :

```html
<link rel="stylesheet" href="loader/popup.css" />
<link rel="stylesheet" href="loader/machine.css" />

<script src="loader/machine.js"></script>
<script src="loader/litha-loader.js"></script>
```

### 4. Construire un bundle unique (`dist/`) *(optionnel, nécessite Node.js)*

```bash
cd litha-loader-3d
node build.js
```

Génère `dist/litha-loader.js` (script global) et `dist/litha-loader.mjs` (module ES) avec le CSS et la scène 3D déjà embarqués.

*(Pour la version 2D publiée sur npm : `npm install @xiwawell/litha-espresso-loader`)*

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

| Variable | Rôle |
| :--- | :--- |
| `--litha-accent` | Barre de progression, liseré et bouton principal de la machine, voyants LED |
| `--litha-surligne` | Badge de la boisson, ombre du HUD, survol des boutons, porte-filtre |
| `--litha-cyan` | Grille architecturale 3D, réservoir d'eau et contour de focus |
| `--litha-fond` | Fond du panneau HUD |
| `--litha-piste` | Fond de la barre de progression |
| `--litha-texte` | Couleur du texte |
| `--litha-bordure` | Bordures des panneaux et boutons |

```css
:root {
  --litha-accent: #165C2E;
  --litha-surligne: #FACC15;
  --litha-cyan: #06B6D4;
}
```
