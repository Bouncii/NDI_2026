// Loader « Litha Espresso » : la popup et sa progression.
// Le dessin (window.LithaMachine) et ses animations vivent dans machine.js et machine.css.
//
//   const cafe = LithaLoader.open();
//   cafe.setProgress(40);          // 0 à 100, facultatif
//   cafe.finish();                 // remplit le verre puis ferme la popup
//   cafe.close();                  // ferme tout de suite
//   cafe.closed.then((pret) => {}) // true si le café était prêt, false si annulé
(function () {
  "use strict";

  const DUREE_CHAUFFE = 1200; // ms
  const DUREE_PRET = 1600;    // ms d'affichage de « prêt » avant la fermeture
  const VITESSE_MAX = 55;     // % de verre par seconde, pour éviter les sauts
  const PLAFOND_AUTO = 90;    // sans nouvelle de la page, le verre s'arrête là

  // Affiché tant que machine.js n'existe pas.
  const DESSIN_PROVISOIRE = `
    <svg class="provisoire" viewBox="0 0 200 200">
      <rect class="filet" x="97" y="20" width="6" height="156"/>
      <rect class="cafe" x="62" y="82" width="76" height="96"/>
      <path class="verre" d="M60 70 V180 H140 V70"/>
    </svg>`;

  const GABARIT = `
    <div class="litha-entete">
      <h2 id="litha-titre">Litha Espresso</h2>
      <button type="button" class="litha-fermer" aria-label="Fermer">×</button>
    </div>
    <div class="litha-scene" aria-hidden="true"></div>
    <div class="litha-jauge" role="progressbar" aria-label="Préparation du café"
         aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span></div>
    <p class="litha-pourcent" aria-hidden="true">0 %</p>
    <p class="litha-message" aria-live="polite"></p>`;

  let enCours = null; // une seule popup à la fois

  function messagePour(etat, pourcent) {
    if (etat === "chauffe") return "La machine chauffe…";
    if (etat === "pret") return "Votre café est prêt !";
    if (pourcent < 50) return "Le café coule…";
    if (pourcent < 90) return "Le verre se remplit…";
    return "Encore quelques gouttes…";
  }

  function open() {
    if (enCours) return enCours;

    const popup = document.createElement("dialog");
    popup.className = "litha";
    popup.setAttribute("aria-labelledby", "litha-titre");
    popup.innerHTML = GABARIT;
    popup.querySelector(".litha-scene").innerHTML = window.LithaMachine || DESSIN_PROVISOIRE;

    const jauge = popup.querySelector(".litha-jauge");
    const texte = popup.querySelector(".litha-pourcent");
    const message = popup.querySelector(".litha-message");

    let etat = "chauffe";
    let cible = null; // null tant que la page n'a donné aucune progression
    let affiche = 0;  // ce que montre le verre, de 0 à 100
    let ferme = false;
    let image = 0;
    let minuterie = 0;
    let resoudre;
    const closed = new Promise((resolve) => { resoudre = resolve; });

    const debut = performance.now();
    let precedent = debut;

    function dessiner() {
      const pourcent = Math.floor(affiche);
      popup.dataset.etat = etat;
      popup.style.setProperty("--progress", (affiche / 100).toFixed(4));
      jauge.setAttribute("aria-valuenow", pourcent);
      texte.textContent = pourcent + " %";
      const nouveau = messagePour(etat, pourcent);
      // On n'écrit que si le texte change, sinon le lecteur d'écran le répète.
      if (message.textContent !== nouveau) message.textContent = nouveau;
    }

    function avancer() {
      const maintenant = performance.now();
      const dt = Math.min((maintenant - precedent) / 1000, 0.1);
      precedent = maintenant;

      if (etat === "chauffe" && maintenant - debut >= DUREE_CHAUFFE) etat = "extraction";

      if (etat === "extraction") {
        if (cible === null) {
          // Durée inconnue : ça monte de moins en moins vite.
          affiche += (PLAFOND_AUTO - affiche) * 0.35 * dt;
        } else {
          // Le verre ne se vide jamais, même si la cible recule.
          affiche = Math.max(affiche, Math.min(cible, affiche + VITESSE_MAX * dt));
        }
        if (affiche >= 100) {
          affiche = 100;
          etat = "pret";
        }
      }

      dessiner();

      if (etat === "pret") minuterie = setTimeout(close, DUREE_PRET);
      else image = requestAnimationFrame(avancer);
    }

    function setProgress(pourcentage) {
      const valeur = Number(pourcentage);
      if (!Number.isFinite(valeur)) return;
      cible = Math.min(100, Math.max(0, valeur));
    }

    function finish() {
      setProgress(100);
    }

    function close() {
      if (ferme) return;
      ferme = true;
      cancelAnimationFrame(image);
      clearTimeout(minuterie);
      if (popup.open) popup.close();
      popup.remove();
      enCours = null;
      resoudre(etat === "pret");
    }

    popup.querySelector(".litha-fermer").addEventListener("click", close);
    popup.addEventListener("close", close); // touche Échap

    document.body.append(popup);
    dessiner();
    popup.showModal();
    image = requestAnimationFrame(avancer);

    enCours = { setProgress, finish, close, closed };
    return enCours;
  }

  window.LithaLoader = { open };
})();
