# NDI_2026 — Branche `Expresso` (Litha Espresso Loader)

Composants de chargement **Litha Espresso** développés pour la **Nuit de l'Info 2026** : une machine à café animée prépare la boisson choisie (`cappuccino`, `espresso`, `long`) pendant le chargement de la page.

Cette branche contient **deux versions distinctes et indépendantes** :

| Dossier | Version | Rendu | Affichage |
| :--- | :--- | :--- | :--- |
| [`litha-loader/`](./litha-loader) | Originale (2D) | SVG + CSS | Fenêtre modale |
| [`litha-loader-3d/`](./litha-loader-3d) | 3D Temps Réel | **WebGL natif** (Z-buffer matériel, 0 dépendance) | **Plein écran** (DA Chrono-Musée 2046 + Vert Litha `#165C2E`) |

---

## Aperçu de `litha-loader-3d/`

- **WebGL natif sans librairie externe** : aucun Three.js ni asset externe à télécharger.
- **Rendu 3D propre et étanche** :
  - Z-buffer matériel (`DEPTH_TEST`), zéro *z-fighting*, contours noirs soudés (*Inverted Hull* + `polygonOffset`).
  - Verre de la tasse, trémie à grains et réservoir en shader **Fresnel** deux passes.
  - Boisson dynamique (`cappuccino` multicouche + mousse, `espresso` + crema, `long`), filets d'écoulement, vapeur 3D et grains sculptés.
  - Rotation interactive de la caméra au glisser-déposer + grille architecturale 3D.
- **Plein écran & transitions** : affichage `100vw × 100dvh` avec transitions d'entrée/sortie et HUD néo-brutaliste.
- **Optimisé** : ~50 Ko brut (~12–15 Ko compressé), ~1,0 Mo de VRAM géométrique, zéro allocation GC par image sur le liquide, `DPR` plafonné à `1.5`, pause automatique quand l'onglet est caché (`visibilitychange`), et prise en charge de `prefers-reduced-motion`.
- **Ambiance sonore optionnelle** : générée en temps réel via **Web Audio API** (désactivée par défaut).

---

## Utilisation rapide

Ouvrir directement `index.html` dans un navigateur (dans `litha-loader/` ou `litha-loader-3d/`), aucun serveur requis.

```js
// Durée inconnue
const cafe = LithaLoader.open({ boisson: "cappuccino", humour: true });
await chargerLesDonnees();
cafe.finish();

// Progression réelle (0 à 100)
const espresso = LithaLoader.open({ boisson: "espresso", son: false });
espresso.setProgress(45);
espresso.setProgress(100);

// Fermeture immédiate (ex. erreur)
cafe.close();
```

### Options principales de `LithaLoader.open(options)`

| Option | Défaut | Description |
| :--- | :--- | :--- |
| `titre` | aucun | Titre affiché dans la barre supérieure |
| `boisson` | `"cappuccino"` | `"cappuccino"`, `"espresso"` ou `"long"` |
| `humour` | `false` | Messages humoristiques pendant l'extraction |
| `son` | `false` | Active l'ambiance café Web Audio dès l'ouverture |
| `couleurs` | aucune | `{ vert, fond, texte }` |
| `messages` | par défaut | Surcharge de `chauffe`, `coule`, `remplit`, `presque`, `pret` |
| `fermable` | `true` | `false` masque la croix et bloque la touche `Échap` |
| `delaiFermeture` | `1600` | Délai (ms) avant fermeture automatique à 100 % |

---

## Structure des dossiers

```text
.
├── litha-loader/          # Version SVG 2D en fenêtre modale (voir litha-loader/README.md)
├── litha-loader-3d/       # Version WebGL 3D plein écran
│   ├── index.html         # Page de démo interactive
│   ├── demo.js            # Contrôles de la démo
│   ├── build.js           # Bundler vers dist/
│   └── loader/
│       ├── litha-loader.js # Popup, progression, transitions et moteur Web Audio
│       ├── machine.js      # Moteur et modèle 3D WebGL
│       ├── machine.css     # Conteneur 3D plein écran
│       └── popup.css       # Habillage néo-brutaliste Chrono-Musée 2046 + Vert #165C2E
└── README.md
```
