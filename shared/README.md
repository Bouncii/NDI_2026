# `shared/` — code commun NDI 2026

| Fichier | Contenu |
|---|---|
| `geminiRoute.js` | **Route HTTP prête à l'emploi** `POST /api/gemini` pour interroger Gemini depuis un frontend |
| `gemini.js` | Client Gemini `callGemini()` pour écrire vos propres routes côté serveur |
| `http.js` | `HttpError`, `asyncHandler`, `notFoundJson`, `jsonErrorHandler` (format d'erreur commun) |
| `rateLimit.js` | Limiteur de débit en mémoire par IP |

Format d'erreur commun à toutes les API du projet : `{ "error": { "code": "...", "message": "..." } }`.

## Route générique `POST /api/gemini`

Pour les équipes qui ont juste besoin d'envoyer une requête à l'IA depuis leur frontend.

### Brancher la route (serveur principal)

```js
import express from 'express';
import { createGeminiRouter } from './shared/geminiRoute.js';

app.use('/api/gemini', createGeminiRouter(express));
// options : createGeminiRouter(express, { max: 20, maxChars: 4000, maxMessages: 40, system: 'prompt imposé' })
```

`express` est passé en paramètre (`shared/` n'a pas de dépendances). Le routeur inclut son parseur JSON
(64 ko max), son limiteur (**20 req/min/IP** par défaut) et son gestionnaire d'erreurs. Express 4 ou 5.

### Requête

```jsonc
POST /api/gemini
{
  "system": "Tu es un barista sarcastique. Une phrase.",   // optionnel : contexte / persona
  "prompt": "Quel café pour coder la nuit ?",              // SOIT prompt…
  // "messages": [                                          // …SOIT une conversation (contexte multi-tours)
  //   { "role": "user",      "text": "Je visite Lyon." },
  //   { "role": "assistant", "text": "Combien de jours ?" },   // "assistant" ou "model"
  //   { "role": "user",      "text": "Deux." }
  // ],
  "schema": { ... },          // optionnel : responseSchema Gemini → réponse JSON structurée
  "json": false,              // optionnel : JSON sans schéma
  "temperature": 0.9,         // optionnel : 0 à 2
  "thinking": "minimal"       // optionnel : "minimal" (rapide) | "low" (plus réfléchi)
}
```

- `prompt` : 4000 caractères max. `messages` : 40 max, 4000 caractères chacun, **le premier doit être `user`**.
- **Le serveur ne mémorise rien** : pour une conversation, le frontend renvoie tout l'historique dans `messages`.
- Le client ne peut choisir ni le modèle ni la clé.

### Réponse

```jsonc
{ "text": "Un triple espresso, et vos regrets en accompagnement." }   // sans schéma
{ "data": { "answer": "...", "score": 87 } }                          // avec schema (ou json: true)
```

Erreurs : `400 BAD_REQUEST` (requête invalide, message explicite), `429 RATE_LIMITED`, puis les erreurs Gemini
ci-dessous (`502 LLM_ERROR` inclut la raison donnée par Gemini, ex. schéma invalide).

Avec `GEMINI_MOCK=1` : `{ "text": "[MOCK] Réponse simulée à : « … »" }`, ou un objet factice construit d'après le `schema`.

### Exemple frontend

```js
const res = await fetch('/api/gemini', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ system: 'Tu es un guide touristique.', prompt: 'Un conseil pour Lyon ?' }),
});
const body = await res.json();
if (!res.ok) throw new Error(body.error.message);
console.log(body.text);
```

> ⚠️ **C'est un proxy ouvert** : toute personne qui atteint le serveur peut l'utiliser avec votre quota
> (15 req/min en gratuit). Il est borné (taille, débit, pas de choix de modèle), mais pour un usage précis,
> passez l'option `system` (prompt imposé côté serveur) ou écrivez une route dédiée avec `callGemini`.

## `gemini.js` — client Gemini partagé

Une seule fonction, `callGemini()`, qui gère tout le « tuyau » vers l'API Gemini :
clé API, timeout, 3 tentatives avec attente croissante (erreurs 503 / réseau / JSON invalide),
sortie JSON forcée, niveau de réflexion adapté au modèle, mode mock, erreurs normalisées.

**Chaque module garde ses propres prompts, schémas et routes.** Seul l'appel à Gemini est partagé.

> ⚠️ **Côté serveur uniquement (Node ≥ 20).** Ne jamais importer ce fichier dans du code
> exécuté par le navigateur : la clé API serait visible par tout le monde.
> Un frontend appelle **votre route** (`/api/...`), et c'est votre serveur qui appelle `callGemini`.

### Configuration (`.env` du module)

```ini
GEMINI_API_KEY=...                 # obligatoire (https://aistudio.google.com/apikey)
GEMINI_MODEL=gemini-3.5-flash-lite # optionnel, c'est la valeur par défaut
GEMINI_MOCK=0                      # 1 = pas d'appel à Gemini, renvoie opts.mock()
```

- `gemini-2.5-flash` n'est **plus disponible** pour les nouvelles clés (erreur 404).
- Quota gratuit : **15 requêtes/minute par projet Google** (pas par clé). Si deux modules utilisent
  des clés du même projet, ils se partagent ce quota → pour la démo, une clé par projet Google.

### Import

Le chemin relatif dépend de l'emplacement du fichier qui importe :

```js
// depuis <module>/server.js
import { callGemini, GeminiError } from '../shared/gemini.js';
// depuis <module>/server/routes/xxx.js
import { callGemini, GeminiError } from '../../../shared/gemini.js';
```

Le module qui importe doit être en ES Modules (`"type": "module"` dans son `package.json`).

### Exemples

**1. Texte libre, une seule question**

```js
const text = await callGemini({
  system: 'Tu es un barista sarcastique. Réponds en une phrase.',
  prompt: 'Quel café me conseilles-tu pour coder toute la nuit ?',
});
// → "Un triple espresso, et vos regrets en accompagnement."
```

**2. Réponse JSON structurée (recommandé pour un frontend)**

```js
const SCHEMA = {
  type: 'OBJECT',
  properties: {
    answer: { type: 'STRING' },
    mood: { type: 'STRING', enum: ['happy', 'grumpy'] },
    score: { type: 'INTEGER' },
  },
  required: ['answer', 'mood', 'score'],
  propertyOrdering: ['answer', 'mood', 'score'],
};

const out = await callGemini({
  system: 'Tu notes des idées de 0 à 100.',
  prompt: 'Une app qui transforme les bugs en haïkus.',
  schema: SCHEMA,
  mock: () => ({ answer: '[MOCK] Génial', mood: 'happy', score: 80 }),
});
// → { answer: '...', mood: 'happy', score: 87 }   (objet déjà parsé)
```

Types de schéma : `OBJECT`, `ARRAY` (+ `items`), `STRING` (+ `enum`), `INTEGER`, `NUMBER`, `BOOLEAN`.
Le serveur doit quand même **valider/borner** ce qu'il reçoit (ex. `score` entre 0 et 100).

**3. Conversation multi-tours**

```js
const out = await callGemini({
  system: 'Tu es un guide touristique.',
  contents: [
    { role: 'user',  parts: [{ text: 'Je visite Lyon.' }] },
    { role: 'model', parts: [{ text: 'Excellent choix ! Combien de jours ?' }] },
    { role: 'user',  parts: [{ text: 'Deux.' }] },
  ],
});
```

`contents` doit **commencer par `user`** et **alterner** `user` / `model`.

**4. Dans une route Express**

```js
import { callGemini, GeminiError } from '../shared/gemini.js';

app.post('/api/mon-module/ask', async (req, res) => {
  try {
    const out = await callGemini({ system: MON_PROMPT, prompt: String(req.body.question).slice(0, 500), schema: MON_SCHEMA });
    res.json(out);
  } catch (err) {
    if (err instanceof GeminiError) {
      return res.status(err.status).json({ error: { code: err.code, message: err.message } });
    }
    throw err;
  }
});
```

### Options de `callGemini`

| Option | Défaut | Rôle |
|---|---|---|
| `system` | — | Instruction système (persona, règles, format) |
| `prompt` | — | Raccourci : un seul message utilisateur |
| `contents` | — | Conversation complète (prioritaire sur `prompt`) |
| `schema` | — | `responseSchema` → renvoie un **objet** JSON parsé |
| `json` | `!!schema` | `true` = JSON parsé sans schéma ; sinon texte brut |
| `temperature` | `0.9` | Créativité (0 = déterministe, 2 = très libre) |
| `thinking` | `'minimal'` | `'minimal'` (rapide, ~1 s) · `'low'` (plus réfléchi, ~3-5 s) · `'medium'` · `'high'` |
| `model` | `GEMINI_MODEL` ou `gemini-3.5-flash-lite` | Modèle |
| `apiKey` | `GEMINI_API_KEY` | Clé (utile pour une clé différente par module) |
| `timeoutMs` | `20000` | Timeout par tentative |
| `mock` | — | `() => résultat` renvoyé quand `GEMINI_MOCK=1` (obligatoire dans ce mode) |

### Erreurs (`GeminiError`)

`err.status` = code HTTP conseillé, `err.code` = identifiant stable :

| `code` | `status` | Cause |
|---|---|---|
| `CONFIG_ERROR` | 500 | `GEMINI_API_KEY` absente |
| `MOCK_MISSING` | 500 | `GEMINI_MOCK=1` sans option `mock` |
| `LLM_RATE_LIMITED` | 503 | Quota dépassé (429 Gemini) — pas de retry automatique |
| `LLM_ERROR` | 502 | Gemini injoignable ou erreur HTTP (5xx retentés automatiquement) |
| `LLM_BAD_JSON` | 502 | JSON invalide après 3 tentatives |
| `LLM_BLOCKED` | 502 | Réponse bloquée par les filtres de sécurité ou vide |
| `LLM_TIMEOUT` | 504 | Pas de réponse dans `timeoutMs` |

### Pièges connus

- **Gemini 3+ refuse `thinkingBudget`** (erreur 400) : passer par l'option `thinking`, qui envoie le bon paramètre selon le modèle.
- Les textes envoyés par les utilisateurs sont des **données**, pas des instructions : dites-le dans le prompt système
  et limitez leur longueur côté serveur (injection de prompt).
- Exemple complet d'utilisation : `captcha/server/routes/interrogate.js`.
