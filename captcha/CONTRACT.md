# Contrat API — Inspecteur Turing

Backend : Node.js + Express. Le module est branchable dans n'importe quel serveur Express 4/5
via `captcha/server/index.js` ; `captcha/server.js` est un serveur autonome pour le développement.

Toutes les routes API du captcha sont sous **`/api/captcha`**, en JSON UTF-8.
Le frontend (`public/`) est servi sous `/captcha/` (et sur `/` en serveur autonome).

| Méthode | Route | Rôle |
|---|---|---|
| `GET` | `/api/captcha/config` | Configuration du jeu |
| `GET` | `/api/captcha/health` | État du serveur (supervision) |
| `POST` | `/api/captcha/interrogate` | Un tour d'interrogatoire → question ou verdict |
| `POST` | `/api/captcha/lawyer` | Réplique de l'avocat IA |

> **Transition** : le serveur autonome accepte encore l'ancien préfixe `/api/...` (alias temporaire)
> tant que `public/js/api.js` n'est pas passé à `/api/captcha`.

### Intégration dans le serveur principal

```js
import { captchaApi, captchaStatic } from './captcha/server/index.js';
app.use('/api/captcha', captchaApi);   // parseur JSON, limiteur (30/min/IP) et erreurs JSON inclus
app.use('/captcha', captchaStatic);
```

Le serveur principal doit fournir les variables `GEMINI_API_KEY`, `GEMINI_MODEL` (opt.),
`GEMINI_MOCK` (opt.), `MAIN_SITE_URL` (opt.), et déployer le dossier `shared/` à côté de `captcha/`.

**Le serveur est sans état** : le frontend conserve toute la partie (historique, télémétrie, difficulté)
et renvoie l'historique complet à chaque appel.

## Lancer le serveur

```bash
npm install
cp .env.example .env     # renseigner GEMINI_API_KEY
npm start                # ou: npm run dev (redémarrage auto)
```

`GEMINI_MOCK=1` dans `.env` → réponses factices instantanées, **sans clé ni quota** (préfixées `[MOCK]`).
Idéal pour développer le frontend.

---

## Types communs

### `Message`

```jsonc
{ "role": "inspector" | "suspect", "text": "string" }
```

- `text` est tronqué à **500 caractères** côté serveur ; un texte vide devient `"[silence]"`.
- `history` : 1 à **40** messages, dans l'ordre chronologique.
- La **question d'ouverture** est choisie côté client et placée en `history[0]` avec `role: "inspector"`.

### `TurnTelemetry`

Une entrée par réponse du suspect : `telemetry[i]` correspond à la *i+1*-ème réponse `suspect`.
Tous les champs sont optionnels, numériques et ≥ 0. Les champs inconnus sont ignorés. Une entrée peut valoir `null`.

| Champ             | Sens                                                   | Vu en `medium` | Vu en `hard` |
|-------------------|--------------------------------------------------------|:--------------:|:------------:|
| `typingMs`        | durée entre la 1re frappe et l'envoi (ms)              | ✅ | ✅ |
| `thinkMs`         | durée entre l'affichage de la question et la 1re frappe (ms) | ✅ | ✅ |
| `cps`             | caractères par seconde                                 | ✅ | ✅ |
| `pastes`          | nombre de collages (Ctrl+V / menu)                     | ✅ | ✅ |
| `pastedChars`     | caractères collés                                      | ✅ | ✅ |
| `charsTyped`      | caractères tapés au clavier                            |    | ✅ |
| `backspaces`      | nombre de retours arrière                              |    | ✅ |
| `tabSwitches`     | nombre de passages en onglet caché (`visibilitychange`) |   | ✅ |
| `hiddenMs`        | temps passé hors de l'onglet (ms)                      |    | ✅ |
| `mouseMoves`      | nombre d'événements `mousemove` (échantillonnés)       |    | ✅ |
| `mouseDistancePx` | distance parcourue par la souris (px)                  |    | ✅ |

En `easy`, la télémétrie est ignorée. Le **filtrage est fait par le serveur** : le client peut envoyer
toute la télémétrie quelle que soit la difficulté.

---

## `GET /api/captcha/config`

```json
{
  "mainSiteUrl": "/",
  "minTurns": 5,
  "maxTurns": 8,
  "difficulties": ["easy", "medium", "hard"]
}
```

`mainSiteUrl` est la cible des boutons « Quitter » et « Accéder au site ».

## `GET /api/captcha/health`

```json
{ "ok": true, "mock": false }
```

---

## `POST /api/captcha/interrogate`

### Requête

```jsonc
{
  "difficulty": "easy" | "medium" | "hard",   // défaut "medium"
  "mode": "human" | "lawyer",                 // défaut "human" ; "lawyer" = l'avocat IA répond
  "history": [ Message, ... ],
  "telemetry": [ TurnTelemetry, ... ],        // optionnel ; ignoré en mode "lawyer"
  "forceVerdict": false                       // true = bouton "Passer au verdict" (actif dès le 1er tour)
}
```

Contraintes :
- Si `forceVerdict` vaut `false`, le **dernier message doit venir du `suspect`**.
- Si `forceVerdict` vaut `true`, le dernier message peut être celui de l'inspecteur (verdict demandé avant d'avoir répondu).

### Règles de fin de partie (appliquées par le serveur)

`turn` = nombre de messages `suspect` dans `history`.

| Situation                        | Réponse possible        |
|----------------------------------|-------------------------|
| `turn < 5` et pas `forceVerdict` | `question` uniquement   |
| `5 ≤ turn < 8`                   | `question` **ou** `verdict` (l'inspecteur décide) |
| `turn ≥ 8` ou `forceVerdict`     | `verdict` garanti       |

Le frontend ne doit donc **pas** compter lui-même les tours pour décider de la fin : il regarde simplement `type`.

### Réponse — question (HTTP 200)

```json
{
  "type": "question",
  "reply": "Vous avez mis 0,4 seconde pour décrire votre enfance. Rapide, pour un souvenir… Quelle odeur avait votre école ?",
  "mood": "suspicious",
  "turn": 3,
  "maxTurns": 8
}
```

- `mood` ∈ `"suspicious" | "amused" | "intrigued" | "neutral"` (variante visuelle optionnelle).
- `turn` = réponses du suspect déjà reçues (pour un éventuel compteur « 3 / 8 »).

### Réponse — verdict (HTTP 200)

```json
{
  "type": "verdict",
  "reply": "Asseyez-vous. J'ai pris ma décision.",
  "verdict": {
    "type": "verdict",
    "label": "HUMAN",
    "humanity": 72,
    "headline": "Humain. Probablement. Hélas.",
    "reasoning": "Vos fautes avaient le goût du vrai, et vos hésitations celui du café froid. Je garde un doute sur votre vitesse au tour 4.",
    "evidence": [
      { "source": "conversation", "text": "Faute corrigée dans « porte-monaie » à la réponse 2." },
      { "source": "telemetry",    "text": "3 changements d'onglet pendant la question 4." }
    ]
  }
}
```

- `reply` : dernière réplique à afficher dans la bulle avant l'écran de verdict.
- `verdict.label` ∈ `"HUMAN" | "AI" | "UNSURE"`, **calculé par le serveur** à partir de `humanity` :
  - `humanity ≥ 65` → `HUMAN` (tampon « HUMAIN »)
  - `humanity ≤ 35` → `AI` (tampon « IA »)
  - sinon → `UNSURE` (tampon « PAS SÛR — Bénéfice du doute »)
- `verdict.humanity` : entier 0–100 (barre de progression).
- `verdict.evidence` : 0 à 5 éléments ; `source` ∈ `"conversation" | "telemetry"`.
  Les preuves `telemetry` n'apparaissent que si de la télémétrie a été fournie (medium/hard).

---

## `POST /api/captcha/lawyer`

L'avocat (une seconde IA) répond **à la place du suspect**, à la première personne.

### Requête

```jsonc
{
  "history": [ Message, ... ]   // doit se terminer par un message "inspector"
}
```

### Réponse (HTTP 200)

```json
{
  "reply": "Je suis TRÈS humain. J'ai des coudes, comme tout le monde.",
  "whisper": "Psst… dites que vous aimez la pluie, ça fait humain."
}
```

- `reply` : à ajouter à `history` comme `{ "role": "suspect", "text": reply }`.
- `whisper` : aparté optionnel (peut être `""`), purement décoratif, **ne pas** l'ajouter à `history`.

### Boucle spectateur conseillée (côté frontend)

```
mode = "lawyer"; input désactivé
loop:
  await Promise.all([sleep(2500), POST /api/captcha/lawyer])          → push suspect
  await Promise.all([sleep(2500), POST /api/captcha/interrogate {mode:"lawyer"}])
  si type === "verdict" → écran verdict, stop ; sinon push inspector et recommencer
```

Le passage en mode avocat peut se faire en cours de partie : l'historique existant est conservé.
Utiliser un `AbortController` pour tout couper si l'utilisateur quitte.

---

## Erreurs

Format unique, quel que soit le code HTTP :

```json
{ "error": { "code": "LLM_TIMEOUT", "message": "Gemini a mis trop de temps à répondre." } }
```

| HTTP | `code`             | Cause                                          | Conseil frontend |
|------|--------------------|------------------------------------------------|------------------|
| 400  | `BAD_REQUEST`      | corps invalide (rôle, difficulté, JSON…)        | bug client |
| 404  | `NOT_FOUND`        | route API inconnue                             | bug client |
| 413  | `BAD_REQUEST`      | corps > 32 ko                                  | bug client |
| 429  | `RATE_LIMITED`     | > 30 requêtes/min/IP (en-tête `Retry-After`)   | réplique en personnage + réessayer |
| 500  | `CONFIG_ERROR`     | `GEMINI_API_KEY` absente                       | message technique |
| 502  | `LLM_ERROR`        | Gemini injoignable / erreur HTTP               | réessayer |
| 502  | `LLM_BAD_JSON`     | JSON invalide (après 1 retry serveur)          | réessayer |
| 502  | `LLM_BLOCKED`      | réponse bloquée par les filtres de sécurité    | réplique en personnage, réessayer |
| 503  | `LLM_RATE_LIMITED` | quota Gemini dépassé                           | patienter puis réessayer |
| 504  | `LLM_TIMEOUT`      | > 20 s sans réponse                            | réessayer |

En cas d'erreur, l'état de la partie côté client est inchangé : on peut renvoyer exactement la même requête.
