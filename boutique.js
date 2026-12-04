const MONEY_KEY = "ndi-bons";
const CARNET_KEY = "ndi-carnet";
const PRIX_CARTE = 250;

const $ = (id) => document.getElementById(id);
const status = $("boutique-statut");
const bouton = $("btn-recuperer");
let solde = 50;
let stock = [];
let carnet = [];

function afficherErreur(message) {
  status.textContent = message;
  status.classList.add("erreur");
  bouton.disabled = true;
}

function lireSolde() {
  const enregistre = localStorage.getItem(MONEY_KEY);
  if (enregistre === null) return 50;

  const valeur = Number(enregistre);
  if (!Number.isFinite(valeur) || valeur < 0) {
    throw new Error("Le solde mémorisé dans ce navigateur est invalide.");
  }
  return Math.floor(valeur);
}

function lireCarnet(initial) {
  const enregistre = localStorage.getItem(CARNET_KEY);
  if (enregistre === null) return initial;

  const donnees = JSON.parse(enregistre);
  if (!donnees || !Array.isArray(donnees.carnet)) {
    throw new Error("Le carnet mémorisé dans ce navigateur est invalide.");
  }
  return donnees.carnet;
}

function ajouterTexte(parent, balise, classe, texte) {
  const element = document.createElement(balise);
  if (classe) element.className = classe;
  element.textContent = texte;
  parent.appendChild(element);
  return element;
}

function afficherCarnet() {
  const liste = $("liste-cartes");
  liste.replaceChildren();
  const total = carnet.reduce((compte, carte) => compte + (Number(carte.quantite) || 0), 0);
  $("carnet-compteur").textContent = `CARTES COLLECTIONNÉES : ${total}`;

  if (carnet.length === 0) {
    ajouterTexte(liste, "p", "etat-vide", "Votre carnet est vide. Récupérez une carte pour commencer la collection.");
    return;
  }

  carnet.forEach((carte) => {
    const entree = document.createElement("article");
    entree.className = "carte-entree";
    const entete = document.createElement("div");
    entete.className = "carte-entete";
    ajouterTexte(entete, "h3", "carte-titre", carte.titre);
    ajouterTexte(entete, "span", "carte-quantite", `×${carte.quantite || 1}`);
    entree.appendChild(entete);
    ajouterTexte(entree, "p", "carte-meta", `${carte.annee} · ${carte.inventeur}`);
    ajouterTexte(entree, "p", "carte-description", carte.description);
    liste.appendChild(entree);
  });
}

function afficherSolde() {
  $("solde").textContent = String(solde);
  bouton.disabled = stock.length === 0 || solde < PRIX_CARTE;
  if (stock.length === 0) {
    status.textContent = "AUCUNE CARTE DISPONIBLE";
  } else if (solde < PRIX_CARTE) {
    status.textContent = `SOLDE INSUFFISANT — ${PRIX_CARTE - solde} BONS MANQUANTS`;
  } else {
    status.textContent = "PRÊT À RETIRER UNE CARTE";
  }
}

function enregistrerRetrait(carte) {
  const nouveauSolde = solde - PRIX_CARTE;
  const index = carnet.findIndex((element) => element.id === carte.id);
  const nouveauCarnet = carnet.map((element) => ({ ...element }));

  if (index >= 0) {
    nouveauCarnet[index].quantite = (Number(nouveauCarnet[index].quantite) || 1) + 1;
  } else {
    nouveauCarnet.push({ ...carte, quantite: 1 });
  }

  try {
    localStorage.setItem(CARNET_KEY, JSON.stringify({ carnet: nouveauCarnet }));
    localStorage.setItem(MONEY_KEY, String(nouveauSolde));
  } catch (error) {
    afficherErreur(`Enregistrement impossible : ${error.message}`);
    return;
  }

  carnet = nouveauCarnet;
  solde = nouveauSolde;
  afficherCarnet();
  afficherSolde();
  status.textContent = `CARTE RÉCUPÉRÉE : ${carte.titre.toUpperCase()}`;
}

bouton.addEventListener("click", () => {
  if (solde < PRIX_CARTE || stock.length === 0) return;
  const carte = stock[Math.floor(Math.random() * stock.length)];
  enregistrerRetrait(carte);
});

async function initialiserBoutique() {
  try {
    const [reponseStock, reponseCarnet] = await Promise.all([
      fetch("data/card/carte_musee.json"),
      fetch("data/card/mon_carnet.json"),
    ]);
    if (!reponseStock.ok || !reponseCarnet.ok) {
      throw new Error("Impossible de charger les fichiers JSON du musée.");
    }

    const donneesStock = await reponseStock.json();
    const donneesCarnet = await reponseCarnet.json();
    if (!Array.isArray(donneesStock.cartes) || !Array.isArray(donneesCarnet.carnet)) {
      throw new Error("Le format des fichiers JSON du musée est invalide.");
    }

    stock = donneesStock.cartes;
    solde = lireSolde();
    carnet = lireCarnet(donneesCarnet.carnet);
    $("stock-info").textContent = `${stock.length} références disponibles dans les archives.`;
    afficherCarnet();
    afficherSolde();
  } catch (error) {
    afficherErreur(`${error.message} Ouvrez la page via un serveur web local.`);
    $("stock-info").textContent = "Stock indisponible.";
    $("liste-cartes").replaceChildren();
    ajouterTexte($("liste-cartes"), "p", "etat-vide", "Le carnet n’a pas pu être chargé.");
  }
}

initialiserBoutique();
