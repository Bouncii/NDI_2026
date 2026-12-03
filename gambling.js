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
  elSolde.textContent = money;
  btnSlot.disabled = busy || money < MISE_PRESSE;
  btnWheel.disabled = busy || money < MISE_ROUE;
  btnSecours.style.display = money < MISE_ROUE ? "inline-block" : "none";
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