const MISE_PRESSE = 10;
const MISE_ROUE = 50;

let money = MISE_ROUE;
let busy = false;
let wheelAngle = 0;

const SYMBOLES = [
  { id: "archive", nom: "ARCHIVE", triple: 90, paire: 25, poids: 24, svg: `<svg viewBox="0 0 48 48" fill="none" stroke="#111111" stroke-width="2.6"><rect x="8" y="10" width="32" height="28"/><line x1="8" y1="19" x2="40" y2="19"/><line x1="18" y1="27" x2="30" y2="27"/></svg>` },
  { id: "prisme", nom: "PRISME", triple: 110, paire: 30, poids: 20, svg: `<svg viewBox="0 0 48 48" fill="none" stroke="#111111" stroke-width="2.6"><polygon points="24,7 41,39 7,39"/><line x1="24" y1="7" x2="24" y2="39"/></svg>` },
  { id: "obelisque", nom: "OBÉLISQUE", triple: 135, paire: 35, poids: 18, svg: `<svg viewBox="0 0 48 48" fill="none" stroke="#111111" stroke-width="2.6"><polygon points="24,6 30,15 32,41 16,41 18,15"/><line x1="18" y1="15" x2="30" y2="15"/></svg>` },
  { id: "sceau", nom: "SCEAU", triple: 160, paire: 45, poids: 15, svg: `<svg viewBox="0 0 48 48" fill="none" stroke="#d92b1e" stroke-width="2.6"><circle cx="24" cy="24" r="16"/><polygon points="24,11 37,24 24,37 11,24"/></svg>` },
  { id: "astre", nom: "ASTRE", triple: 200, paire: 50, poids: 13, svg: `<svg viewBox="0 0 48 48" fill="none" stroke="#111111" stroke-width="2.6"><circle cx="24" cy="24" r="8" fill="#e3b23c"/><line x1="24" y1="4" x2="24" y2="12"/><line x1="24" y1="36" x2="24" y2="44"/><line x1="4" y1="24" x2="12" y2="24"/><line x1="36" y1="24" x2="44" y2="24"/><line x1="10" y1="10" x2="16" y2="16"/><line x1="32" y1="32" x2="38" y2="38"/><line x1="38" y1="10" x2="32" y2="16"/><line x1="16" y1="32" x2="10" y2="38"/></svg>` },
  { id: "couronne", nom: "COURONNE", triple: 250, paire: 60, poids: 10, svg: `<svg viewBox="0 0 48 48" fill="none" stroke="#111111" stroke-width="2.6"><polygon points="7,36 10,15 19,25 24,11 29,25 38,15 41,36" fill="#d92b1e"/><line x1="7" y1="40" x2="41" y2="40"/></svg>` }
];

const SECTEURS_ROUE = [
  { label: "+150", color: "#e3b23c", textColor: "#111111", delta: 150 },
  { label: "-100", color: "#d92b1e", textColor: "#fff8f5", delta: -100 },
  { label: "+20", color: "#e8e2d5", textColor: "#111111", delta: 20 },
  { label: "RELANCE", color: "#263248", textColor: "#f3efe6", relance: true },
  { label: "-100", color: "#b82015", textColor: "#fff8f5", delta: -100 },
  { label: "+50", color: "#111111", textColor: "#f3efe6", delta: 50 },
  { label: "PERDU", color: "#d8d1c2", textColor: "#111111", delta: 0 },
  { label: "+20", color: "#dcd5c6", textColor: "#111111", delta: 20 },
  { label: "-100", color: "#d92b1e", textColor: "#fff8f5", delta: -100 },
  { label: "+50", color: "#1c1c1c", textColor: "#f3efe6", delta: 50 },
  { label: "RELANCE", color: "#1b2436", textColor: "#f3efe6", relance: true },
  { label: "PERDU", color: "#cfc7b6", textColor: "#111111", delta: 0 }
];

const $ = (id) => document.getElementById(id);
const elSolde = $("solde");
const elPresseStatut = $("presse-statut");
const elRoueStatut = $("roue-statut");
const btnSlot = $("btn-slot");
const btnWheel = $("btn-wheel");
const btnSecours = $("btn-secours");
const rouleaux = [$("r0"), $("r1"), $("r2")];
const wheelCanvas = $("wheel-canvas");

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const setMoney = (val) => { money = Math.max(0, Math.round(val)); };

function updateUI() {
  const miseCyl = Math.max(1, Math.floor(Number($("mise-roulette")?.value) || 0));
  elSolde.textContent = money;
  btnSlot.disabled = busy || money < MISE_PRESSE;
  btnWheel.disabled = busy || money < MISE_ROUE;
  if ($("btn-roulette")) $("btn-roulette").disabled = busy || money < miseCyl;
  btnSecours.style.display = money < MISE_PRESSE ? "inline-block" : "none";
}

function setRouleau(el, sym) {
  el.querySelector(".sym-art").innerHTML = sym.svg;
  el.querySelector(".sym-nom").textContent = sym.nom;
}

function tirerPondere() {
  const total = SYMBOLES.reduce((sum, s) => sum + s.poids, 0);
  let r = Math.random() * total;
  const idx = SYMBOLES.findIndex((s) => (r -= s.poids) <= 0);
  return idx === -1 ? 0 : idx;
}

function launchMachine() {
  if (busy || money < MISE_PRESSE) return;
  busy = true;
  setMoney(money - MISE_PRESSE);
  updateUI();
  rouleaux.forEach((r) => r.classList.remove("win"));
  elPresseStatut.textContent = "FRAPPE EN COURS...";

  const finalIdx = [tirerPondere(), tirerPondere(), tirerPondere()];
  const timer = setInterval(() => rouleaux.forEach((r) => setRouleau(r, SYMBOLES[randInt(0, SYMBOLES.length - 1)])), 65);

  setTimeout(() => {
    clearInterval(timer);
    const [a, b, c] = finalIdx;
    finalIdx.forEach((idx, i) => setRouleau(rouleaux[i], SYMBOLES[idx]));

    let statut = `AUCUN ALIGNEMENT (-${MISE_PRESSE})`;
    if (a === b && b === c) {
      const sym = SYMBOLES[a];
      setMoney(money + sym.triple);
      statut = `TRIPLÉ ${sym.nom} (+${sym.triple})`;
      rouleaux.forEach((r) => r.classList.add("win"));
    } else if (a === b || b === c || a === c) {
      const sym = SYMBOLES[a === b ? a : b === c ? b : a];
      setMoney(money + sym.paire);
      statut = `PAIRE ${sym.nom} (+${sym.paire})`;
      rouleaux.forEach((r) => r.classList.add("win"));
    }

    elPresseStatut.textContent = statut;
    busy = false;
    updateUI();
  }, 650);
}

function drawWheel() {
  const ctx = wheelCanvas.getContext("2d");
  const size = wheelCanvas.width;
  const center = size / 2;
  const radius = center - 6;
  const arc = (2 * Math.PI) / SECTEURS_ROUE.length;

  ctx.clearRect(0, 0, size, size);
  SECTEURS_ROUE.forEach((sec, i) => {
    const start = -Math.PI / 2 - arc / 2 + i * arc;
    const end = start + arc;

    ctx.beginPath();
    ctx.moveTo(center, center);
    ctx.arc(center, center, radius, start, end);
    ctx.closePath();
    ctx.fillStyle = sec.color;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#111111";
    ctx.stroke();

    ctx.save();
    ctx.translate(center, center);
    ctx.rotate(start + arc / 2);
    ctx.textAlign = "right";
    ctx.fillStyle = sec.textColor;
    ctx.font = "700 12.5px 'Space Mono', monospace";
    ctx.fillText(sec.label, radius - 14, 4);
    ctx.restore();
  });

  ctx.beginPath();
  ctx.arc(center, center, 22, 0, Math.PI * 2);
  ctx.fillStyle = "#e8e2d5";
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "#111111";
  ctx.stroke();
}

function spinWheelStep(depth, done) {
  if (depth >= 5) {
    elRoueStatut.textContent = "LIMITE DE 5 RELANCES ATTEINTE";
    return done();
  }

  const idx = randInt(0, SECTEURS_ROUE.length - 1);
  const sec = SECTEURS_ROUE[idx];
  const sliceDeg = 360 / SECTEURS_ROUE.length;
  const target = (360 - ((idx * sliceDeg) % 360)) % 360;
  const current = ((wheelAngle % 360) + 360) % 360;

  wheelAngle += ((target - current + 360) % 360) + 360 * 5;
  wheelCanvas.style.transform = `rotate(${wheelAngle}deg)`;
  elRoueStatut.textContent = "ROTATION EN COURS...";

  setTimeout(() => {
    if (sec.relance) {
      elRoueStatut.textContent = "RELANCE GRATUITE EN COURS...";
      return setTimeout(() => spinWheelStep(depth + 1, done), 600);
    }
    setMoney(money + sec.delta);
    elRoueStatut.textContent = sec.delta > 0
      ? `CRAN VERROUILLÉ : +${sec.delta} BONS`
      : sec.delta < 0
        ? "CRAN PÉNALITÉ : -100 (PLANCHER 0)"
        : "CRAN NEUTRE : PERDU (0)";
    done();
  }, 2450);
}

function launchFortuneWheel() {
  if (busy || money < MISE_ROUE) return;
  busy = true;
  setMoney(money - MISE_ROUE);
  updateUI();
  spinWheelStep(0, () => { busy = false; updateUI(); });
}

const rouletteCallable = (() => {
  const CYLINDRE = [
    0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10,
    5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26
  ];
  const ROUGES = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);

  let pari = { type: "rouge", valeur: "rouge" };
  let ballAngle = 0;

  const couleur = (n) => (n === 0 ? "vert" : ROUGES.has(n) ? "rouge" : "noir");
  const fillOf = (c) => (c === "vert" ? "#2f5d3a" : c === "rouge" ? "#d92b1e" : "#111111");

  const drawCylindre = () => {
    const canvas = $("roulette-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const size = canvas.width;
    const cx = size / 2;
    const rOut = cx - 3;
    const rIn = rOut - 34;
    const arc = (2 * Math.PI) / CYLINDRE.length;

    ctx.clearRect(0, 0, size, size);
    CYLINDRE.forEach((num, i) => {
      const start = -Math.PI / 2 - arc / 2 + i * arc;
      const end = start + arc;

      ctx.beginPath();
      ctx.moveTo(cx, cx);
      ctx.arc(cx, cx, rOut, start, end);
      ctx.arc(cx, cx, rIn, end, start, true);
      ctx.closePath();
      ctx.fillStyle = fillOf(couleur(num));
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = "#e8e2d5";
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cx);
      ctx.rotate(start + arc / 2);
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff8f5";
      ctx.font = "700 9px 'Space Mono', monospace";
      ctx.fillText(String(num), rOut - 12, 3);
      ctx.restore();
    });

    ctx.beginPath();
    ctx.arc(cx, cx, rIn, 0, Math.PI * 2);
    ctx.fillStyle = "#dcd4c3";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#111111";
    ctx.stroke();
  };

  const evaluer = (num, mise) => {
    const coul = couleur(num);
    const parite = num === 0 ? "zero" : num % 2 === 0 ? "pair" : "impair";

    if (pari.type === "numero") {
      if (num === pari.valeur) {
        const mult = num === 0 ? 15 : 12;
        return { gain: mise * mult, texte: `BILLE SUR ${num} (${coul.toUpperCase()}) : +${mise * mult} (x${mult})` };
      }
      return { gain: 0, texte: `BILLE SUR ${num} (${coul.toUpperCase()}) : PERDU (-${mise})` };
    }
    if (pari.type === "rouge" || pari.type === "noir") {
      return coul === pari.type
        ? { gain: mise * 2, texte: `BILLE SUR ${num} (${coul.toUpperCase()}) : +${mise * 2} (x2)` }
        : { gain: 0, texte: `BILLE SUR ${num} (${coul.toUpperCase()}) : PERDU (-${mise})` };
    }
    return parite === pari.type
      ? { gain: mise * 2, texte: `BILLE SUR ${num} (${parite.toUpperCase()}) : +${mise * 2} (x2)` }
      : { gain: 0, texte: `BILLE SUR ${num} (${parite.toUpperCase()}) : PERDU (-${mise})` };
  };

  const syncSelection = () => {
    const statut = $("roulette-statut");
    document.querySelectorAll(".btn-pari").forEach((b) => b.classList.toggle("actif", pari.type === b.dataset.pari));
    document.querySelectorAll(".btn-num").forEach((b) => b.classList.toggle("actif", pari.type === "numero" && Number(b.dataset.num) === pari.valeur));
    if (statut) statut.textContent = `PARI ACTIF : ${pari.type === "numero" ? `NUMÉRO ${pari.valeur}` : pari.valeur.toUpperCase()}`;
  };

  const initGrille = () => {
    const grille = $("grille-numeros");
    if (!grille || grille.dataset.ready) return;
    grille.dataset.ready = "1";

    const frag = document.createDocumentFragment();
    const z = document.createElement("button");
    z.type = "button";
    z.className = "btn-num zero";
    z.dataset.num = "0";
    z.textContent = "0 (VERT)";
    frag.appendChild(z);

    for (let n = 1; n <= 36; n++) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `btn-num ${couleur(n)}`;
      b.dataset.num = String(n);
      b.textContent = String(n);
      frag.appendChild(b);
    }
    grille.appendChild(frag);

    grille.addEventListener("click", (e) => {
      const btn = e.target.closest(".btn-num");
      if (!btn || busy) return;
      pari = { type: "numero", valeur: Number(btn.dataset.num) };
      syncSelection();
    });

    document.querySelectorAll(".btn-pari").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (busy) return;
        pari = { type: btn.dataset.pari, valeur: btn.dataset.pari };
        syncSelection();
      });
    });

    syncSelection();
  };

  const lancer = (onFinish) => {
    const inputMise = $("mise-roulette");
    const statut = $("roulette-statut");
    const orbite = $("bille-orbite");
    const billeNum = $("bille-num");
    const mise = Math.max(1, Math.floor(Number(inputMise?.value) || 0));
    if (busy || money < mise) return;

    busy = true;
    setMoney(money - mise);
    updateUI();
    if (statut) statut.textContent = "LA BILLE TOURNE (0–36)...";
    if (billeNum) billeNum.textContent = "…";

    const num = randInt(0, 36);
    const idx = CYLINDRE.indexOf(num);
    const sliceDeg = 360 / CYLINDRE.length;
    const targetDeg = (idx * sliceDeg) % 360;
    const currentMod = ((ballAngle % 360) + 360) % 360;

    ballAngle += ((targetDeg - currentMod + 360) % 360) + 360 * 5;
    if (orbite) orbite.style.transform = `rotate(${ballAngle}deg)`;

    setTimeout(() => {
      if (billeNum) billeNum.textContent = String(num);
      const res = evaluer(num, mise);
      if (res.gain > 0) setMoney(money + res.gain);
      if (statut) statut.textContent = res.texte;
      busy = false;
      updateUI();
      if (typeof onFinish === "function") onFinish(res);
    }, 2250);
  };

  drawCylindre();
  initGrille();
  $("btn-roulette")?.addEventListener("click", () => lancer());
  $("mise-roulette")?.addEventListener("input", updateUI);

  return lancer;
})();

$("legende-symboles").innerHTML = SYMBOLES.map((s) => `
  <div class="badge-sym">
    <span class="badge-sym-gauche">${s.svg}<span>${s.nom}</span></span>
    <span class="badge-sym-cote">x3:+${s.triple}</span>
  </div>
`).join("");

setRouleau(rouleaux[0], SYMBOLES[0]);
setRouleau(rouleaux[1], SYMBOLES[1]);
setRouleau(rouleaux[2], SYMBOLES[3]);
drawWheel();

btnSlot.addEventListener("click", launchMachine);
btnWheel.addEventListener("click", launchFortuneWheel);
btnSecours.addEventListener("click", () => { setMoney(money + 50); updateUI(); });
updateUI();