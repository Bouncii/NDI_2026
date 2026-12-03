
(function () {
  "use strict";

  const DUREE_CHAUFFE = 1200;
  const DUREE_PRET = 1600;
  const VITESSE_MAX = 55;
  const PLAFOND_AUTO = 90;

  const MESSAGES = {
    chauffe: "La machine chauffe…",
    coule: "Le café coule…",
    remplit: "Le verre se remplit…",
    presque: "Encore quelques gouttes…",
    pret: "Votre café est prêt !",
  };

  // Affiché tant que machine.js n'existe pas.
  const DESSIN_PROVISOIRE = `
    <svg class="provisoire" viewBox="0 0 200 200">
      <rect class="filet" x="97" y="20" width="6" height="156"/>
      <rect class="cafe" x="62" y="82" width="76" height="96"/>
      <path class="verre" d="M60 70 V180 H140 V70"/>
    </svg>`;

  const GABARIT = `
    <div class="litha-entete">
      <h2 id="litha-titre"></h2>
      <button type="button" class="litha-fermer" aria-label="Fermer">×</button>
    </div>
    <div class="litha-scene" aria-hidden="true"></div>
    <div class="litha-jauge" role="progressbar" aria-label="Préparation du café"
         aria-valuemin="0" aria-valuemax="100"><span></span></div>
    <p class="litha-pourcent" aria-hidden="true"></p>
    <p class="litha-message" id="litha-message" aria-live="polite"></p>`;

  let enCours = null;

  function cleMessage(etat, pourcent) {
    if (etat !== "extraction") return etat;
    if (pourcent < 50) return "coule";
    if (pourcent < 90) return "remplit";
    return "presque";
  }

  function open(options = {}) {
    if (enCours) return enCours;

    const messages = { ...MESSAGES, ...options.messages };
    const fermable = options.fermable !== false;
    const delaiFermeture = Number.isFinite(options.delaiFermeture)
      ? Math.max(0, options.delaiFermeture)
      : DUREE_PRET;

    const popup = document.createElement("dialog");
    popup.className = "litha";
    popup.setAttribute("aria-labelledby", "litha-titre");
    popup.setAttribute("aria-describedby", "litha-message");
    popup.innerHTML = GABARIT;
    popup.querySelector("h2").textContent = options.titre ?? "Litha Espresso";
    popup.querySelector(".litha-scene").innerHTML = window.LithaMachine || DESSIN_PROVISOIRE;

    const bouton = popup.querySelector(".litha-fermer");
    const jauge = popup.querySelector(".litha-jauge");
    const texte = popup.querySelector(".litha-pourcent");
    const message = popup.querySelector(".litha-message");

    let etat = "chauffe";
    let mesure = false; // true dès que la page donne une vraie progression
    let cible = null;
    let affiche = 0;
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
      popup.dataset.mode = mesure ? "mesure" : "indetermine";
      popup.style.setProperty("--progress", (affiche / 100).toFixed(4));
      // Durée inconnue : pas de valeur à annoncer tant que ce n'est pas prêt.
      if (mesure || etat === "pret") jauge.setAttribute("aria-valuenow", pourcent);
      else jauge.removeAttribute("aria-valuenow");
      texte.textContent = mesure ? pourcent + " %" : "";
      const nouveau = messages[cleMessage(etat, pourcent)];
      if (message.textContent !== nouveau) message.textContent = nouveau;
    }

    function avancer() {
      const maintenant = performance.now();
      const dt = Math.min((maintenant - precedent) / 1000, 0.1);
      precedent = maintenant;

      if (etat === "chauffe" && maintenant - debut >= DUREE_CHAUFFE) etat = "extraction";

      if (etat === "extraction") {
        if (cible === null) {
          affiche += (PLAFOND_AUTO - affiche) * 0.35 * dt;
        } else {
          affiche = Math.max(affiche, Math.min(cible, affiche + VITESSE_MAX * dt));
        }
        if (affiche >= 100) {
          affiche = 100;
          etat = "pret";
        }
      }

      dessiner();

      if (etat === "pret") minuterie = setTimeout(close, delaiFermeture);
      else image = requestAnimationFrame(avancer);
    }

    function setProgress(pourcentage) {
      const valeur = Number(pourcentage);
      if (!Number.isFinite(valeur) || cible === 100) return;
      cible = Math.min(100, Math.max(0, valeur));
      if (!mesure) {
        mesure = true;
        affiche = Math.min(affiche, cible);
      }
    }

    function finish() {
      cible = 100;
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

    if (fermable) {
      bouton.addEventListener("click", close);
    } else {
      bouton.remove();
      popup.setAttribute("closedby", "none");
      popup.addEventListener("cancel", (e) => e.preventDefault());
      popup.addEventListener("keydown", (e) => {
        if (e.key === "Escape") e.preventDefault();
      });
    }
    popup.addEventListener("close", close);

    document.body.append(popup);
    dessiner();
    popup.showModal();
    image = requestAnimationFrame(avancer);

    enCours = { setProgress, finish, close, closed };
    return enCours;
  }

  window.LithaLoader = { open };
})();
