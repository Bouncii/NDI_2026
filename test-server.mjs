import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Router } from "express";
import {
  MISE_PRESSE,
  MISE_ROUE,
  evaluateSlot,
  evaluateWheel,
  evaluateRoulette,
} from "./server/gameEngine.js";
import {
  PRIX_CARTE,
  evaluateCardPurchase,
} from "./server/storeEngine.js";
import {
  getPlayerMoney,
  setPlayerMoney,
  getInventory,
  getCatalogue,
} from "./server/sqlStoreAdapter.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Log clair des requêtes pour voir immédiatement ce qui passe ou ce qui manque (ex: un CSS)
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString().slice(11, 19)}] ${req.method} ${req.url}`);
  next();
});

// --- ROUTES API MÉTIER ---
const api = Router();

function getPlayerId(req) {
  return String(req.headers["x-player-id"] || req.body?.joueur || "default");
}

api.get("/health", (_req, res) => {
  res.json({ ok: true, mode: "local-test" });
});

api.get("/state", async (req, res, next) => {
  try {
    const pid = getPlayerId(req);
    const [money, carnet] = await Promise.all([getPlayerMoney(pid), getInventory(pid)]);
    res.json({
      money,
      mise_presse: MISE_PRESSE,
      mise_roue: MISE_ROUE,
      prix_carte: PRIX_CARTE,
      carnet,
    });
  } catch (err) {
    next(err);
  }
});

api.post("/gambling/games/slot", async (req, res, next) => {
  try {
    const pid = getPlayerId(req);
    const current = await getPlayerMoney(pid);
    const result = evaluateSlot(current);
    if (!result.ok) return res.status(400).json({ detail: result.error });
    const money = await setPlayerMoney(pid, result.money);
    res.json({ ...result, money });
  } catch (err) {
    next(err);
  }
});

api.post("/gambling/games/wheel", async (req, res, next) => {
  try {
    const pid = getPlayerId(req);
    const current = await getPlayerMoney(pid);
    const result = evaluateWheel(current);
    if (!result.ok) return res.status(400).json({ detail: result.error });
    const money = await setPlayerMoney(pid, result.money);
    res.json({ ...result, money });
  } catch (err) {
    next(err);
  }
});

api.post("/gambling/games/roulette", async (req, res, next) => {
  try {
    const pid = getPlayerId(req);
    const current = await getPlayerMoney(pid);
    const result = evaluateRoulette(current, req.body || {});
    if (!result.ok) return res.status(400).json({ detail: result.error });
    const money = await setPlayerMoney(pid, result.money);
    res.json({ ...result, money });
  } catch (err) {
    next(err);
  }
});

api.post("/store/buy", async (req, res, next) => {
  try {
    const pid = getPlayerId(req);
    const [solde, stock, carnetActuel] = await Promise.all([
      getPlayerMoney(pid),
      getCatalogue(),
      getInventory(pid),
    ]);
    const result = evaluateCardPurchase(solde, stock, carnetActuel, PRIX_CARTE);
    if (!result.ok) return res.status(400).json({ detail: result.error });
    const money = await setPlayerMoney(pid, result.money);
    res.json({ ...result, money });
  } catch (err) {
    next(err);
  }
});

app.use("/api", api);

// --- FICHIERS STATIQUES & ACCÈS DIRECT AUX PAGES ---
app.use(express.static(__dirname, { index: false }));

const pages = ["index", "salle", "boutique", "classeur", "gambling"];
for (const name of pages) {
  app.get(`/${name}`, (_req, res) => {
    const filePath = path.join(__dirname, `${name}.html`);
    if (fs.existsSync(filePath)) return res.sendFile(filePath);
    res.status(404).send(`Fichier ${name}.html introuvable à la racine.`);
  });
}

app.get("/", (_req, res) => {
  const indexPath = path.join(__dirname, "index.html");
  if (fs.existsSync(indexPath)) return res.sendFile(indexPath);
  const gamblingPath = path.join(__dirname, "gambling.html");
  if (fs.existsSync(gamblingPath)) return res.sendFile(gamblingPath);
  res.send("Serveur local actif. Ouvre /gambling.html ou /index.html");
});

// Fallback 404 propre
app.use((req, res) => {
  res.status(404).send(`404 — Introuvable : ${req.path}`);
});

// Gestionnaire d'erreurs centralisé
app.use((err, _req, res, _next) => {
  console.error("[TEST SERVER ERROR]", err);
  res.status(err.statusCode ?? 500).json({ detail: err.message || "Erreur interne" });
});

app.listen(PORT, () => {
  console.log(`\nServeur de test prêt sur http://localhost:${PORT}`);
  console.log(`- Gambling : http://localhost:${PORT}/gambling.html`);
  console.log(`- Boutique : http://localhost:${PORT}/boutique.html`);
  console.log(`- Classeur : http://localhost:${PORT}/classeur.html`);
  console.log(`- Salle    : http://localhost:${PORT}/salle.html?salle=01\n`);
});