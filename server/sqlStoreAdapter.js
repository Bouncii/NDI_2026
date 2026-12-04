// Importe ici vos contrôleurs SQL existants lorsque prêts :
// import { getSoldeJoueur, updateSoldeJoueur } from "../controllers/soldeController.js";
// import { getAllCartesMusee, getCarnetJoueur, ajouterCarteCarnet } from "../controllers/carteController.js";

import { evaluateSlot, evaluateWheel, evaluateRoulette } from "./gameEngine.js";
import { PRIX_CARTE, evaluateCardPurchase } from "./storeEngine.js";

export { PRIX_CARTE };

// Fallback mémoire uniquement tant que vos contrôleurs SQL ne sont pas branchés
const fallbackState = {
  money: 50,
  catalogue: [],
  carnet: [],
};

export async function getPlayerMoney(playerId = "default") {
  // TODO: remplacer par votre contrôleur SQL (ex: return await getSoldeJoueur(playerId))
  return fallbackState.money;
}

export async function setPlayerMoney(playerId = "default", newMoney) {
  const clamped = Math.max(0, Math.round(Number(newMoney) || 0));
  // TODO: remplacer par votre contrôleur SQL (ex: await updateSoldeJoueur(playerId, clamped))
  fallbackState.money = clamped;
  return clamped;
}

export async function getInventory(playerId = "default") {
  // TODO: remplacer par votre contrôleur SQL (ex: return await getCarnetJoueur(playerId))
  return fallbackState.carnet;
}

export async function getCatalogue() {
  // TODO: remplacer par votre contrôleur SQL (ex: return await getAllCartesMusee())
  return fallbackState.catalogue;
}

export async function runSlotGame(playerId = "default") {
  const currentMoney = await getPlayerMoney(playerId);
  const result = evaluateSlot(currentMoney);
  if (!result.ok) return { ok: false, status: 400, error: result.error };

  const money = await setPlayerMoney(playerId, result.money);
  return {
    ok: true,
    indices: result.indices,
    win: result.win,
    statut: result.statut,
    money,
  };
}

export async function runWheelGame(playerId = "default") {
  const currentMoney = await getPlayerMoney(playerId);
  const result = evaluateWheel(currentMoney);
  if (!result.ok) return { ok: false, status: 400, error: result.error };

  const money = await setPlayerMoney(playerId, result.money);
  return {
    ok: true,
    etapes: result.etapes,
    money,
  };
}

export async function runRouletteGame(playerId = "default", bet) {
  const currentMoney = await getPlayerMoney(playerId);
  const result = evaluateRoulette(currentMoney, bet || {});
  if (!result.ok) return { ok: false, status: 400, error: result.error };

  const money = await setPlayerMoney(playerId, result.money);
  return {
    ok: true,
    numero: result.numero,
    couleur: result.couleur,
    gain: result.gain,
    statut: result.statut,
    money,
  };
}

export async function buyRandomCard(playerId = "default") {
  // TODO: idéalement exécuter dans une transaction SQL avec verrouillage ligne/solde
  const [solde, stock, carnetActuel] = await Promise.all([
    getPlayerMoney(playerId),
    getCatalogue(),
    getInventory(playerId),
  ]);

  const result = evaluateCardPurchase(solde, stock, carnetActuel, PRIX_CARTE);
  if (!result.ok) {
    return { ok: false, status: 400, error: result.error };
  }

  const nouveauSolde = await setPlayerMoney(playerId, result.money);
  // TODO: persister l'ajout de result.carte dans le carnet du joueur en SQL
  fallbackState.carnet = result.carnet;

  return {
    ok: true,
    carte: result.carte,
    money: nouveauSolde,
    carnet: result.carnet,
  };
}