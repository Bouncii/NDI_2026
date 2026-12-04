import crypto from "node:crypto";

export const MISE_PRESSE = 10;
export const MISE_ROUE = 20;

export const SYMBOLES = [
  { nom: "ARCHIVE", triple: 90, paire: 25, poids: 24 },
  { nom: "PRISME", triple: 110, paire: 30, poids: 20 },
  { nom: "OBÉLISQUE", triple: 135, paire: 35, poids: 18 },
  { nom: "SCEAU", triple: 160, paire: 45, poids: 15 },
  { nom: "ASTRE", triple: 200, paire: 50, poids: 13 },
  { nom: "COURONNE", triple: 250, paire: 60, poids: 10 },
];

export const SECTEURS_ROUE = [
  { index: 0, label: "+150", delta: 150, relance: false },
  { index: 1, label: "+50", delta: 50, relance: false },
  { index: 2, label: "+20", delta: 20, relance: false },
  { index: 3, label: "RELANCE", delta: 0, relance: true },
  { index: 4, label: "-100", delta: -100, relance: false },
  { index: 5, label: "+50", delta: 50, relance: false },
  { index: 6, label: "+20", delta: 20, relance: false },
  { index: 7, label: "RELANCE", delta: 0, relance: true },
  { index: 8, label: "+50", delta: 50, relance: false },
  { index: 9, label: "-100", delta: -100, relance: false },
  { index: 10, label: "+20", delta: 20, relance: false },
  { index: 11, label: "PERDU", delta: 0, relance: false },
];

const ROUGES = new Set([
  1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
]);

function randInt(min, max) {
  return crypto.randomInt(min, max + 1);
}

export function clampMoney(val) {
  return Math.max(0, Math.round(Number(val) || 0));
}

export function tirerSymbolePondere() {
  const total = SYMBOLES.reduce((acc, s) => acc + s.poids, 0);
  let r = randInt(1, total);
  for (let i = 0; i < SYMBOLES.length; i++) {
    r -= SYMBOLES[i].poids;
    if (r <= 0) return i;
  }
  return 0;
}

export function evaluateSlot(currentMoney) {
  const solde = clampMoney(currentMoney);
  if (solde < MISE_PRESSE) {
    return { ok: false, error: "Solde insuffisant pour actionner la presse." };
  }

  let nextMoney = clampMoney(solde - MISE_PRESSE);
  const indices = [tirerSymbolePondere(), tirerSymbolePondere(), tirerSymbolePondere()];
  const [a, b, c] = indices;

  let win = false;
  let statut = `AUCUN ALIGNEMENT (-${MISE_PRESSE})`;

  if (a === b && b === c) {
    const sym = SYMBOLES[a];
    nextMoney = clampMoney(nextMoney + sym.triple);
    statut = `TRIPLÉ ${sym.nom} (+${sym.triple})`;
    win = true;
  } else if (a === b || b === c || a === c) {
    const idxPaire = a === b ? a : b === c ? b : a;
    const sym = SYMBOLES[idxPaire];
    nextMoney = clampMoney(nextMoney + sym.paire);
    statut = `PAIRE ${sym.nom} (+${sym.paire})`;
    win = true;
  }

  return { ok: true, indices, win, statut, money: nextMoney };
}

export function evaluateWheel(currentMoney) {
  const solde = clampMoney(currentMoney);
  if (solde < MISE_ROUE) {
    return { ok: false, error: "Solde insuffisant pour tourner le disque." };
  }

  let nextMoney = clampMoney(solde - MISE_ROUE);
  const etapes = [];
  const maxRelances = 5;

  for (let depth = 0; depth < maxRelances; depth++) {
    const sec = SECTEURS_ROUE[randInt(0, SECTEURS_ROUE.length - 1)];
    if (sec.relance) {
      etapes.push({
        index: sec.index,
        relance: true,
        statut: "RELANCE GRATUITE EN COURS...",
      });
    } else {
      nextMoney = clampMoney(nextMoney + sec.delta);
      let msg = "CRAN NEUTRE : PERDU (0)";
      if (sec.delta > 0) msg = `CRAN VERROUILLÉ : +${sec.delta} BONS`;
      else if (sec.delta < 0) msg = "CRAN PÉNALITÉ : -100 (PLANCHER 0)";

      etapes.push({
        index: sec.index,
        relance: false,
        statut: msg,
      });
      break;
    }
  }

  if (etapes.length > 0 && etapes[etapes.length - 1].relance) {
    etapes.push({
      index: etapes[etapes.length - 1].index,
      relance: false,
      statut: "LIMITE DE 5 RELANCES ATTEINTE",
    });
  }

  return { ok: true, etapes, money: nextMoney };
}

export function couleurRoulette(n) {
  if (n === 0) return "vert";
  return ROUGES.has(n) ? "rouge" : "noir";
}

export function evaluateRoulette(currentMoney, { mise, type, valeur }) {
  const solde = clampMoney(currentMoney);
  const betAmount = Math.floor(Number(mise) || 0);

  if (betAmount < 1) {
    return { ok: false, error: "Mise invalide." };
  }
  if (solde < betAmount) {
    return { ok: false, error: "Solde insuffisant pour cette mise." };
  }

  let nextMoney = clampMoney(solde - betAmount);
  const num = randInt(0, 36);
  const coul = couleurRoulette(num);
  const parite = num === 0 ? "zero" : num % 2 === 0 ? "pair" : "impair";

  let gain = 0;
  let texte = `BILLE SUR ${num} (${coul.toUpperCase()}) : PERDU (-${betAmount})`;

  if (type === "numero") {
    const cible = Number(valeur);
    if (!Number.isInteger(cible) || cible < 0 || cible > 36) {
      return { ok: false, error: "Numéro de pari invalide." };
    }
    if (num === cible) {
      const mult = num === 0 ? 15 : 12;
      gain = betAmount * mult;
      texte = `BILLE SUR ${num} (${coul.toUpperCase()}) : +${gain} (x${mult})`;
    }
  } else if (type === "rouge" || type === "noir") {
    if (coul === type) {
      gain = betAmount * 2;
      texte = `BILLE SUR ${num} (${coul.toUpperCase()}) : +${gain} (x2)`;
    }
  } else if (type === "pair" || type === "impair") {
    if (parite === type) {
      gain = betAmount * 2;
      texte = `BILLE SUR ${num} (${parite.toUpperCase()}) : +${gain} (x2)`;
    }
  } else {
    return { ok: false, error: "Type de pari non supporté." };
  }

  if (gain > 0) {
    nextMoney = clampMoney(nextMoney + gain);
  }

  return {
    ok: true,
    numero: num,
    couleur: coul,
    gain,
    statut: texte,
    money: nextMoney,
  };
}