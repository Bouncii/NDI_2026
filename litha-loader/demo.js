// Faux chargements pour montrer le loader.

const resultat = document.querySelector("#resultat");

function optionsBase() {
  return {
    boisson: document.querySelector("#boisson").value,
    humour: document.querySelector("#humour").checked,
    son: document.querySelector("#son").checked,
    couleurs: {
      vert: document.querySelector("#couleurVert").value,
    },
  };
}

function ouvrir(options = {}) {
  resultat.textContent = "";
  const cafe = LithaLoader.open({ ...optionsBase(), ...options });
  cafe.closed.then((pret) => {
    resultat.textContent = pret ? "Café servi." : "Préparation arrêtée.";
  });
  return cafe;
}

function simulerProgression(cafe) {
  let pourcentage = 0;
  cafe.setProgress(0);
  const minuteur = setInterval(() => {
    pourcentage += 5 + Math.random() * 12;
    cafe.setProgress(pourcentage);
    if (pourcentage >= 100) clearInterval(minuteur);
  }, 400);
  cafe.closed.then(() => clearInterval(minuteur));
}

document.querySelector("#cafe").addEventListener("click", () => {
  simulerProgression(ouvrir());
});

document.querySelector("#cafe-inconnu").addEventListener("click", () => {
  const cafe = ouvrir();
  const attente = setTimeout(cafe.finish, 5000);
  cafe.closed.then(() => clearTimeout(attente));
});

document.querySelector("#cafe-perso").addEventListener("click", () => {
  document.body.classList.add("perso");
  const cafe = ouvrir({
    titre: "Votre noisette",
    messages: { pret: "Servez-vous !" },
    delaiFermeture: 2500,
    couleurs: null,
  });
  simulerProgression(cafe);
  cafe.closed.then(() => document.body.classList.remove("perso"));
});

document.querySelector("#cafe-arret").addEventListener("click", () => {
  const cafe = ouvrir();
  const arret = setTimeout(cafe.close, 3000);
  cafe.closed.then(() => clearTimeout(arret));
});
