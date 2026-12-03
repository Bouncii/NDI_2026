// Deux faux chargements pour montrer le loader.

// 1. La page connaît sa progression.
document.querySelector("#cafe").addEventListener("click", () => {
  const cafe = LithaLoader.open();
  let pourcentage = 0;
  const minuteur = setInterval(() => {
    pourcentage += 5 + Math.random() * 12;
    cafe.setProgress(pourcentage);
    if (pourcentage >= 100) clearInterval(minuteur);
  }, 400);
  cafe.closed.then(() => clearInterval(minuteur));
});

// 2. La page ne sait pas combien de temps ça prendra.
document.querySelector("#cafe-inconnu").addEventListener("click", () => {
  const cafe = LithaLoader.open();
  const attente = setTimeout(cafe.finish, 5000);
  cafe.closed.then(() => clearTimeout(attente));
});
