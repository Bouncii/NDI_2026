import crypto from "node:crypto";

export const PRIX_CARTE = 250;

function randIndex(length) {
  return crypto.randomInt(0, length);
}

export function clampMoney(val) {
  return Math.max(0, Math.round(Number(val) || 0));
}

export function getRandomCard(stock) {
  if (!Array.isArray(stock) || stock.length === 0) {
    return null;
  }
  return stock[randIndex(stock.length)];
}

export function addCardToInventory(inventory, card) {
  const list = Array.isArray(inventory) ? inventory.map((item) => ({ ...item })) : [];
  if (!card || card.id === undefined || card.id === null) {
    return list;
  }

  const index = list.findIndex((item) => item.id === card.id);
  if (index >= 0) {
    list[index].quantite = (Number(list[index].quantite) || 1) + 1;
  } else {
    list.push({
      ...card,
      quantite: 1,
    });
  }

  return list;
}

export function evaluateCardPurchase(currentMoney, stock, inventory, price = PRIX_CARTE) {
  const solde = clampMoney(currentMoney);
  const cardPrice = clampMoney(price);

  if (!Array.isArray(stock) || stock.length === 0) {
    return {
      ok: false,
      code: "EMPTY_STOCK",
      error: "Aucune carte disponible dans le stock.",
      money: solde,
      carnet: Array.isArray(inventory) ? inventory : [],
    };
  }

  if (solde < cardPrice) {
    return {
      ok: false,
      code: "INSUFFICIENT_FUNDS",
      error: `Solde insuffisant (${cardPrice} requis).`,
      money: solde,
      carnet: Array.isArray(inventory) ? inventory : [],
    };
  }

  const carte = getRandomCard(stock);
  if (!carte) {
    return {
      ok: false,
      code: "NO_CARD_DRAWN",
      error: "Impossible de tirer une carte.",
      money: solde,
      carnet: Array.isArray(inventory) ? inventory : [],
    };
  }

  const nextMoney = clampMoney(solde - cardPrice);
  const nextInventory = addCardToInventory(inventory, carte);

  return {
    ok: true,
    prix: cardPrice,
    carte,
    money: nextMoney,
    carnet: nextInventory,
  };
}