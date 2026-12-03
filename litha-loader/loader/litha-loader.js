// Loader « Litha Espresso » : la popup et sa progression.
// Le dessin (window.LithaMachine) et ses animations vivent dans machine.js et machine.css.
//
//   const cafe = LithaLoader.open({ boisson: "cappuccino", humour: true, son: false });
//   cafe.setProgress(40);          // 0 à 100, facultatif
//   cafe.finish();                 // remplit le verre puis ferme la popup
//   cafe.close();                  // ferme tout de suite
//   cafe.closed.then((pret) => {}) // true si le café était prêt, false si annulé
(function () {
  "use strict";

  const DUREE_CHAUFFE = 1200;
  const DUREE_PRET = 1600;
  const VITESSE_MAX = 55;
  const PLAFOND_AUTO = 90;

  const BOISSONS = {
    cappuccino: "Cappuccino",
    espresso: "Espresso",
    long: "Café long",
  };

  const MESSAGES = {
    chauffe: "La machine chauffe…",
    coule: "Le café coule…",
    remplit: "Le verre se remplit…",
    presque: "Encore quelques gouttes…",
    pret: "Votre café est prêt !",
  };

  const MESSAGES_HUMOUR = [
    "Torréfaction des octets en cours…",
    "Extraction à 9 bars de bande passante…",
    "Ajout d'une noisette de performance…",
    "Mouture fine des données en cours…",
    "Votre pause-café est presque prête…",
  ];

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
      <span class="litha-badge" data-litha-badge></span>
      <button type="button" class="litha-fermer" aria-label="Fermer">×</button>
    </div>
    <div class="litha-scene" aria-hidden="true"></div>
    <div class="litha-jauge" role="progressbar" aria-label="Préparation du café"
         aria-valuemin="0" aria-valuemax="100"><span></span></div>
    <p class="litha-pourcent" aria-hidden="true"></p>
    <p class="litha-message" id="litha-message" aria-live="polite"></p>
    <div class="litha-outils">
      <button type="button" class="litha-son" aria-pressed="false">🔇 Son coupé</button>
    </div>`;

  let enCours = null;

  function creerMoteurAudio() {
    let ctx = null;
    let source = null;
    let gainNoeud = null;

    function assurerContexte() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!ctx) ctx = new AudioCtx();
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return ctx;
    }

    function demarrer() {
      const audio = assurerContexte();
      if (!audio || source) return;
      const taille = audio.sampleRate * 2;
      const buffer = audio.createBuffer(1, taille, audio.sampleRate);
      const data = buffer.getChannelData(0);
      let dernier = 0;
      for (let i = 0; i < taille; i++) {
        const blanc = Math.random() * 2 - 1;
        data[i] = (dernier + 0.04 * blanc) / 1.04;
        dernier = data[i];
      }
      source = audio.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filtre = audio.createBiquadFilter();
      filtre.type = "bandpass";
      filtre.frequency.value = 620;
      filtre.Q.value = 0.9;

      gainNoeud = audio.createGain();
      gainNoeud.gain.setValueAtTime(0.001, audio.currentTime);
      gainNoeud.gain.exponentialRampToValueAtTime(0.05, audio.currentTime + 0.3);

      source.connect(filtre);
      filtre.connect(gainNoeud);
      gainNoeud.connect(audio.destination);
      source.start();
    }

    function arreter(avecDing) {
      if (source && ctx && gainNoeud) {
        try {
          const now = ctx.currentTime;
          gainNoeud.gain.cancelScheduledValues(now);
          gainNoeud.gain.setValueAtTime(Math.max(gainNoeud.gain.value, 0.001), now);
          gainNoeud.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
          const s = source;
          setTimeout(() => { try { s.stop(); } catch (_) {} }, 180);
        } catch (_) {}
      }
      source = null;
      gainNoeud = null;

      if (avecDing) {
        const audio = assurerContexte();
        if (!audio) return;
        const osc = audio.createOscillator();
        const g = audio.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, audio.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1174.66, audio.currentTime + 0.12);
        g.gain.setValueAtTime(0.045, audio.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.42);
        osc.connect(g);
        g.connect(audio.destination);
        osc.start();
        osc.stop(audio.currentTime + 0.44);
      }
    }

    return { demarrer, arreter };
  }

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
    const boisson = BOISSONS[options.boisson] ? options.boisson : "cappuccino";
    const humour = options.humour === true;
    let sonActif = Boolean(options.son);
    const delaiFermeture = Number.isFinite(options.delaiFermeture)
      ? Math.max(0, options.delaiFermeture)
      : DUREE_PRET;

    const popup = document.createElement("dialog");
    popup.className = "litha";
    popup.dataset.boisson = boisson;
    popup.setAttribute("aria-labelledby", "litha-titre");
    popup.setAttribute("aria-describedby", "litha-message");
    popup.innerHTML = GABARIT;
    popup.querySelector("h2").textContent = options.titre ?? "Litha Espresso";
    if (options.titre) popup.classList.add("litha-avec-titre");
    popup.querySelector("[data-litha-badge]").textContent = BOISSONS[boisson];
    popup.querySelector(".litha-scene").innerHTML = window.LithaMachine || DESSIN_PROVISOIRE;

    if (options.couleurs) {
      if (options.couleurs.vert) popup.style.setProperty("--litha-accent", options.couleurs.vert);
      if (options.couleurs.fond) popup.style.setProperty("--litha-fond", options.couleurs.fond);
      if (options.couleurs.texte) popup.style.setProperty("--litha-texte", options.couleurs.texte);
    }

    const bouton = popup.querySelector(".litha-fermer");
    const jauge = popup.querySelector(".litha-jauge");
    const texte = popup.querySelector(".litha-pourcent");
    const message = popup.querySelector(".litha-message");
    const btnSon = popup.querySelector(".litha-son");
    const audio = creerMoteurAudio();

    function majBoutonSon() {
      btnSon.setAttribute("aria-pressed", sonActif ? "true" : "false");
      btnSon.textContent = sonActif ? "🔊 Ambiance café" : "🔇 Son coupé";
    }
    majBoutonSon();

    btnSon.addEventListener("click", () => {
      sonActif = !sonActif;
      majBoutonSon();
      if (sonActif && !ferme) audio.demarrer();
      else audio.arreter(false);
    });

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

    function dessiner(maintenant) {
      const pourcent = Math.floor(affiche);
      popup.dataset.etat = etat;
      popup.dataset.mode = mesure ? "mesure" : "indetermine";
      popup.style.setProperty("--progress", (affiche / 100).toFixed(4));
      if (mesure || etat === "pret") jauge.setAttribute("aria-valuenow", pourcent);
      else jauge.removeAttribute("aria-valuenow");
      texte.textContent = mesure ? pourcent + " %" : "";

      let nouveau;
      if (humour && etat === "extraction" && !options.messages) {
        const idx = Math.floor((maintenant - debut - DUREE_CHAUFFE) / 2400) % MESSAGES_HUMOUR.length;
        nouveau = MESSAGES_HUMOUR[Math.max(0, idx)];
      } else {
        nouveau = messages[cleMessage(etat, pourcent)];
      }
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
          if (sonActif) audio.arreter(true);
        }
      }

      dessiner(maintenant);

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
      audio.arreter(false);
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
    dessiner(debut);
    popup.showModal();
    if (sonActif) audio.demarrer();
    image = requestAnimationFrame(avancer);

    enCours = { setProgress, finish, close, closed };
    return enCours;
  }

  window.LithaLoader = { open, BOISSONS: Object.keys(BOISSONS) };
})();
