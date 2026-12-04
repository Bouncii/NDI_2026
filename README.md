# NDI_2026

## API des tirages

À ajouter dans le point d'entrée Node.js :

```js
import gamblingRoutes from "./routes/gamblingRoutes.js";
app.use(express.json());
app.use("/api", gamblingRoutes);
```

## Quiz dans le terminal

Après avoir chargé les cartes dans un `Carte_musee`, lancez un quiz avec :

```python
from aiform import lancer_quiz

lancer_quiz(stock_musee)
```

Le quiz tire une carte au hasard et demande une question à l'API locale
`http://localhost:3000/api/gemini`. Le serveur doit être démarré avant l'appel.
La réponse de l'IA suit le schéma `{"question": "...", "reponses": ["...", "...", "..."], "bonne_reponse": "..."}`.

## Boutique et carnet

Lancez un serveur web local à la racine du projet, puis ouvrez `http://localhost:8000/boutique.html` :

```sh
python3 -m http.server 8000
```

La boutique lit le stock et le carnet depuis `data/card/`. Les retraits et le solde partagé avec les tirages sont conservés dans le stockage local du navigateur ; ils ne modifient pas les fichiers JSON.
