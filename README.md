# NDI_2026

**À ajouter dans le point d'entrée Node.js** :

```js
import gamblingRoutes from "./routes/gamblingRoutes.js";
app.use(express.json());
app.use("/api", gamblingRoutes);
```
