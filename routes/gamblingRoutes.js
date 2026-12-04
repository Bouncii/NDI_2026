import { Router } from "express";
import {
  MISE_PRESSE,
  MISE_ROUE,
  evaluateSlot,
  evaluateWheel,
  evaluateRoulette,
} from "../gamesEngine.js";
import {
  PRIX_CARTE,
  getPlayerMoney,
  setPlayerMoney,
  getInventory,
  buyRandomCard,
} from "../sqlStoreAdapter.js";

const router = Router();

function getPlayerId(req) {
  return String(req.headers["x-player-id"] || "default");
}

router.get("/state", async (req, res, next) => {
  try {
    const playerId = getPlayerId(req);
    const [money, carnet] = await Promise.all([
      getPlayerMoney(playerId),
      getInventory(playerId),
    ]);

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

router.post("/games/slot", async (req, res, next) => {
  try {
    const playerId = getPlayerId(req);
    const currentMoney = await getPlayerMoney(playerId);
    const result = evaluateSlot(currentMoney);

    if (!result.ok) {
      return res.status(400).json({ detail: result.error });
    }

    const persistedMoney = await setPlayerMoney(playerId, result.money);
    res.json({
      indices: result.indices,
      win: result.win,
      statut: result.statut,
      money: persistedMoney,
    });
  } catch (err) {
    next(err);
  }
});

router.post("/games/wheel", async (req, res, next) => {
  try {
    const playerId = getPlayerId(req);
    const currentMoney = await getPlayerMoney(playerId);
    const result = evaluateWheel(currentMoney);

    if (!result.ok) {
      return res.status(400).json({ detail: result.error });
    }

    const persistedMoney = await setPlayerMoney(playerId, result.money);
    res.json({
      etapes: result.etapes,
      money: persistedMoney,
    });
  } catch (err) {
    next(err);
  }
});

router.post("/games/roulette", async (req, res, next) => {
  try {
    const playerId = getPlayerId(req);
    const currentMoney = await getPlayerMoney(playerId);
    const result = evaluateRoulette(currentMoney, req.body || {});

    if (!result.ok) {
      return res.status(400).json({ detail: result.error });
    }

    const persistedMoney = await setPlayerMoney(playerId, result.money);
    res.json({
      numero: result.numero,
      couleur: result.couleur,
      gain: result.gain,
      statut: result.statut,
      money: persistedMoney,
    });
  } catch (err) {
    next(err);
  }
});

router.post("/store/buy", async (req, res, next) => {
  try {
    const playerId = getPlayerId(req);
    const result = await buyRandomCard(playerId);

    if (!result.ok) {
      return res.status(result.status || 400).json({ detail: result.error });
    }

    res.json({
      carte: result.carte,
      money: result.money,
      carnet: result.carnet,
    });
  } catch (err) {
    next(err);
  }
});

router.get("/inventory", async (req, res, next) => {
  try {
    const playerId = getPlayerId(req);
    const [money, carnet] = await Promise.all([
      getPlayerMoney(playerId),
      getInventory(playerId),
    ]);
    res.json({ money, carnet });
  } catch (err) {
    next(err);
  }
});

export default router;