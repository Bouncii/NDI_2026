import express from "express";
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
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(__dirname));

const router = Router();

function playerIdFrom(req) {
  return String(req.headers["x-player-id"] || req.body?.joueur || "default");
}

router.get("/state", async (req, res, next) => {
  try {
    const pid = playerIdFrom(req);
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

router.post("/gambling/games/slot", async (req, res, next) => {
  try {
    const pid = playerIdFrom(req);
    const current = await getPlayerMoney(pid);
    const result = evaluateSlot(current);
    if (!result.ok) return res.status(400).json({ detail: result.error });
    const money = await setPlayerMoney(pid, result.money);
    res.json({ ...result, money });
  } catch (err) {
    next(err);
  }
});

router.post("/gambling/games/wheel", async (req, res, next) => {
  try {
    const pid = playerIdFrom(req);
    const current = await getPlayerMoney(pid);
    const result = evaluateWheel(current);
    if (!result.ok) return res.status(400).json({ detail: result.error });
    const money = await setPlayerMoney(pid, result.money);
    res.json({ ...result, money });
  } catch (err) {
    next(err);
  }
});

router.post("/gambling/games/roulette", async (req, res, next) => {
  try {
    const pid = playerIdFrom(req);
    const current = await getPlayerMoney(pid);
    const result = evaluateRoulette(current, req.body || {});
    if (!result.ok) return res.status(400).json({ detail: result.error });
    const money = await setPlayerMoney(pid, result.money);
    res.json({ ...result, money });
  } catch (err) {
    next(err);
  }
});

router.post("/store/buy", async (req, res, next) => {
  try {
    const pid = playerIdFrom(req);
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

app.use("/api", router);

app.use((err, _req, res, _next) => {
  console.error("[LOCAL TEST ERROR]", err);
  res.status(err.statusCode ?? 500).json({ detail: err.message || "Erreur serveur locale" });
});

app.listen(PORT, () => {
  console.log(`Serveur de test lancé sur http://localhost:${PORT}`);
});