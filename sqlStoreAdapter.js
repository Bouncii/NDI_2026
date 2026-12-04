// Importe ici vos contrôleurs SQL existants, par exemple :
// import { getSoldeJoueur, updateSoldeJoueur } from "../controllers/soldeController.js";
// import { getAllCartesMusee, getCarnetJoueur, ajouterCarteCarnet } from "../controllers/carteController.js";

export const PRIX_CARTE = 250;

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

export async function buyRandomCard(playerId = "default") {
  // TODO: idéalement exécuter dans une transaction SQL avec verrouillage ligne/solde
  const solde = await getPlayerMoney(playerId);
  if (solde < PRIX_CARTE) {
    return { ok: false, status: 400, error: "Solde insuffisant (250 bons requis)." };
  }

  // TODO: récupérer le stock de cartes via votre contrôleur SQL (ex: await getAllCartesMusee())
  const stock = fallbackState.catalogue;
  if (!Array.isArray(stock) || stock.length === 0) {
    return { ok: false, status: 400, error: "Aucune carte disponible dans le stock SQL." };
  }

  const carteTiree = stock[Math.floor(Math.random() * stock.length)];
  const nouveauSolde = await setPlayerMoney(playerId, solde - PRIX_CARTE);

  // TODO: enregistrer l'acquisition en base via votre contrôleur SQL (ex: await ajouterCarteCarnet(playerId, carteTiree.id))
  const existante = fallbackState.carnet.find((c) => c.id === carteTiree.id);
  if (existante) {
    existante.quantite = (existante.quantite || 1) + 1;
  } else {
    fallbackState.carnet.push({ ...carteTiree, quantite: 1 });
  }

  return {
    ok: true,
    carte: carteTiree,
    money: nouveauSolde,
    carnet: await getInventory(playerId),
  };
}