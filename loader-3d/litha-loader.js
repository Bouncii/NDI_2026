// Loader « Litha Espresso » : la popup et sa progression.
// Le dessin (window.LithaMachine3D) et ses animations vivent dans machine.js et machine.css.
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
    <div class="litha-hud">
      <div class="litha-jauge" role="progressbar" aria-label="Préparation du café"
           aria-valuemin="0" aria-valuemax="100"><span></span></div>
      <div class="litha-hud-infos">
        <p class="litha-message" id="litha-message" aria-live="polite"></p>
        <p class="litha-pourcent" aria-hidden="true"></p>
      </div>
      <div class="litha-outils">
        <button type="button" class="litha-son" aria-pressed="false">🔇 Son coupé</button>
      </div>
    </div>`;

  let enCours = null;

  function creerMoteurAudio() {
    let ctx = null;
    let actif = false;
    let etatCourant = "chauffe";
    let noeuds = [];
    let goutteTimer = 0;

    function assurerContexte() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!ctx) ctx = new AudioCtx();
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return ctx;
    }

    function nettoyerNoeuds() {
      clearInterval(goutteTimer);
      goutteTimer = 0;
      noeuds.forEach((n) => {
        try { n.stop(); } catch (_) {}
        try { n.disconnect(); } catch (_) {}
      });
      noeuds = [];
    }

    function jouerGoutte() {
      if (!ctx || !actif || etatCourant !== "extraction") return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const freq = 950 + Math.random() * 850;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.45, now + 0.045);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.012, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.065);
    }

    function lancerChauffe() {
      const audio = assurerContexte();
      if (!audio) return;
      nettoyerNoeuds();

      // Léger bourdonnement de chauffe
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = "triangle";
      osc.frequency.value = 108;
      gain.gain.setValueAtTime(0.0001, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.014, audio.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start();
      noeuds.push(osc, gain);
    }

    function lancerEcoulement() {
      const audio = assurerContexte();
      if (!audio) return;
      nettoyerNoeuds();

      // 1. Pompe espresso (ronronnement doux ~92 Hz)
      const pompe = audio.createOscillator();
      const pompeGain = audio.createGain();
      pompe.type = "sawtooth";
      pompe.frequency.value = 92;
      const pompeFiltre = audio.createBiquadFilter();
      pompeFiltre.type = "lowpass";
      pompeFiltre.frequency.value = 180;
      pompeGain.gain.setValueAtTime(0.0001, audio.currentTime);
      pompeGain.gain.exponentialRampToValueAtTime(0.016, audio.currentTime + 0.2);
      pompe.connect(pompeFiltre);
      pompeFiltre.connect(pompeGain);
      pompeGain.connect(audio.destination);
      pompe.start();

      // 2. Jet de café qui coule (bruit filtré + modulation liquide)
      const taille = audio.sampleRate * 2;
      const buffer = audio.createBuffer(1, taille, audio.sampleRate);
      const data = buffer.getChannelData(0);
      let dernier = 0;
      for (let i = 0; i < taille; i++) {
        const blanc = Math.random() * 2 - 1;
        data[i] = (dernier + 0.08 * blanc) / 1.08;
        dernier = data[i];
      }
      const bruit = audio.createBufferSource();
      bruit.buffer = buffer;
      bruit.loop = true;

      const filtreJet = audio.createBiquadFilter();
      filtreJet.type = "bandpass";
      filtreJet.frequency.value = 1050;
      filtreJet.Q.value = 0.75;

      const lfo = audio.createOscillator();
      const lfoGain = audio.createGain();
      lfo.frequency.value = 7.5;
      lfoGain.gain.value = 240;
      lfo.connect(lfoGain);
      lfoGain.connect(filtreJet.frequency);
      lfo.start();

      const jetGain = audio.createGain();
      jetGain.gain.setValueAtTime(0.0001, audio.currentTime);
      jetGain.gain.exponentialRampToValueAtTime(0.065, audio.currentTime + 0.25);

      bruit.connect(filtreJet);
      filtreJet.connect(jetGain);
      jetGain.connect(audio.destination);
      bruit.start();

      noeuds.push(pompe, pompeFiltre, pompeGain, bruit, filtreJet, lfo, lfoGain, jetGain);

      // 3. Petites bulles / gouttes dans le verre
      goutteTimer = setInterval(() => {
        if (Math.random() < 0.65) jouerGoutte();
      }, 170);
    }

    function jouerDing() {
      const audio = assurerContexte();
      if (!audio) return;
      const now = audio.currentTime;
      [880, 1318.5].forEach((freq, idx) => {
        const osc = audio.createOscillator();
        const g = audio.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        g.gain.setValueAtTime(0.04, now + idx * 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.45);
        osc.connect(g);
        g.connect(audio.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.46);
      });
    }

    function setEtat(etat) {
      etatCourant = etat;
      if (!actif) return;
      if (etat === "chauffe") lancerChauffe();
      else if (etat === "extraction") lancerEcoulement();
      else if (etat === "pret") {
        nettoyerNoeuds();
        jouerDing();
      }
    }

    function demarrer(etat) {
      actif = true;
      setEtat(etat || etatCourant);
    }

    function arreter() {
      actif = false;
      nettoyerNoeuds();
    }

    return { demarrer, arreter, setEtat };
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
    popup.className = "litha litha-3d";
    popup.dataset.boisson = boisson;
    popup.setAttribute("aria-labelledby", "litha-titre");
    popup.setAttribute("aria-describedby", "litha-message");
    popup.innerHTML = GABARIT;
    popup.querySelector("h2").textContent = options.titre ?? "Litha Espresso";
    if (options.titre) popup.classList.add("litha-avec-titre");
    popup.querySelector("[data-litha-badge]").textContent = BOISSONS[boisson];
    popup.querySelector(".litha-scene").innerHTML = window.LithaMachine3D || DESSIN_PROVISOIRE;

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
      if (sonActif && !ferme) audio.demarrer(etat);
      else audio.arreter();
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

      if (etat === "chauffe" && maintenant - debut >= DUREE_CHAUFFE) {
        etat = "extraction";
        audio.setEtat("extraction");
      }

      if (etat === "extraction") {
        if (cible === null) {
          affiche += (PLAFOND_AUTO - affiche) * 0.35 * dt;
        } else {
          affiche = Math.max(affiche, Math.min(cible, affiche + VITESSE_MAX * dt));
        }
        if (affiche >= 100) {
          affiche = 100;
          etat = "pret";
          audio.setEtat("pret");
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
      audio.arreter();
      const reduit = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const terminer = () => {
        if (popup.open) popup.close();
        popup.remove();
        enCours = null;
        resoudre(etat === "pret");
      };
      if (reduit || !popup.open) {
        terminer();
      } else {
        popup.classList.add("litha-sortie");
        setTimeout(terminer, 320);
      }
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
    if (sonActif) audio.demarrer(etat);
    image = requestAnimationFrame(avancer);

    enCours = { setProgress, finish, close, closed };
    return enCours;
  }

  window.LithaLoader3D = { open, BOISSONS: Object.keys(BOISSONS) };
})();
