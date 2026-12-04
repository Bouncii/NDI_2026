/** Assainissement + filtrage par difficulté + mise en forme texte de la télémétrie. */

const FIELDS = {
  typingMs: (v) => `frappe ${(v / 1000).toFixed(1)} s`,
  thinkMs: (v) => `délai avant 1re touche ${(v / 1000).toFixed(1)} s`,
  charsTyped: (v) => `${v} car. tapés`,
  cps: (v) => `${v.toFixed(1)} car/s`,
  backspaces: (v) => `${v} retour(s) arrière`,
  pastes: (v) => `${v} collage(s) Ctrl+V`,
  pastedChars: (v) => `${v} car. collés`,
  tabSwitches: (v) => `${v} changement(s) d'onglet`,
  hiddenMs: (v) => `${(v / 1000).toFixed(1)} s hors de l'onglet`,
  mouseMoves: (v) => `${v} mouvements de souris`,
  mouseDistancePx: (v) => `${Math.round(v)} px parcourus à la souris`,
};

export const TELEMETRY_FIELDS = Object.keys(FIELDS);

// Ce que l'inspecteur a le droit de voir selon la difficulté.
// Le filtrage est fait ici : on ne fait pas confiance au client.
const VISIBLE = {
  easy: [],
  medium: ['typingMs', 'thinkMs', 'cps', 'pastes', 'pastedChars'],
  hard: TELEMETRY_FIELDS,
};

const MAX_VALUE = 1e7;

/** Garde uniquement les champs connus, numériques, finis, bornés. Entrées invalides → null. */
export function sanitizeTelemetry(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 16).map((entry) => {
    if (!entry || typeof entry !== 'object') return null;
    const clean = {};
    for (const key of TELEMETRY_FIELDS) {
      const v = Number(entry[key]);
      if (Number.isFinite(v)) clean[key] = Math.min(Math.max(v, 0), MAX_VALUE);
    }
    return Object.keys(clean).length ? clean : null;
  });
}

// Seuils des alertes injectées dans le prompt (voir TELEMETRY_GUIDE dans prompts/inspector.js)
export const ALERTS = {
  pasteRedChars: 30, // collage > 30 car. sur un tour → ROUGE
  hiddenRedMs: 4000, // > 4 s hors onglet sur un tour…
  hiddenRedMinChars: 60, // …suivi d'une réponse d'au moins 60 car. → ROUGE
  cpsOrange: 14, // > 14 car/s sans collage → ORANGE
  cpsMinChars: 20, // (ignoré sur les réponses trop courtes pour mesurer une vitesse fiable)
  noBackspaceOrangeChars: 100, // 0 retour arrière sur une réponse > 100 car. → ORANGE
  humanMinBackspaces: 3, // 0 collage + ≥ 3 retours arrière au total → INDICE HUMAIN
};

/**
 * Alertes explicites (MAJUSCULES) calculées par le code, uniquement sur les champs visibles
 * à cette difficulté. `answers[i]` = texte de la réponse i (même index que telemetry).
 */
function telemetryAlerts(telemetry, fields, answers) {
  const sees = (f) => fields.includes(f);
  const alerts = [];
  let totalPastes = 0;
  let totalBackspaces = 0;
  let measured = 0;

  telemetry.forEach((t, i) => {
    if (!t) return;
    measured++;
    const n = i + 1;
    const len = answers[i]?.length ?? 0;
    const pasted = (t.pastes ?? 0) > 0 || (t.pastedChars ?? 0) > 0;
    totalPastes += t.pastes ?? 0;
    totalBackspaces += t.backspaces ?? 0;

    if (sees('pastedChars') && (t.pastedChars ?? 0) > ALERTS.pasteRedChars) {
      alerts.push(`⚠️ ALERTE ROUGE : ${t.pastedChars} CARACTÈRES COLLÉS D'UN COUP À LA RÉPONSE ${n}.`);
    }
    if (sees('hiddenMs') && (t.hiddenMs ?? 0) > ALERTS.hiddenRedMs && len >= ALERTS.hiddenRedMinChars) {
      alerts.push(`⚠️ ALERTE ROUGE : ${(t.hiddenMs / 1000).toFixed(1)} S HORS DE L'ONGLET PUIS RÉPONSE DE ${len} CARACTÈRES À LA RÉPONSE ${n} (ALLER-RETOUR VERS UNE IA ?).`);
    }
    if (sees('cps') && !pasted && (t.cps ?? 0) > ALERTS.cpsOrange && len >= ALERTS.cpsMinChars) {
      alerts.push(`🟠 ALERTE ORANGE : FRAPPE À ${t.cps.toFixed(1)} CAR/S SANS COLLAGE À LA RÉPONSE ${n}.`);
    }
    if (sees('backspaces') && !pasted && t.backspaces === 0 && len > ALERTS.noBackspaceOrangeChars) {
      alerts.push(`🟠 ALERTE ORANGE : AUCUN RETOUR ARRIÈRE SUR UNE RÉPONSE DE ${len} CARACTÈRES (RÉPONSE ${n}).`);
    }
  });

  if (sees('backspaces') && measured && totalPastes === 0 && totalBackspaces >= ALERTS.humanMinBackspaces) {
    alerts.push(`✅ INDICE HUMAIN : AUCUN COLLAGE ET ${totalBackspaces} RETOURS ARRIÈRE AU TOTAL (HÉSITATIONS, CORRECTIONS).`);
  }
  return alerts;
}

/**
 * Renvoie un bloc texte pour le prompt, ou null si rien à montrer.
 * @param {Array} telemetry  télémétrie assainie (index i = réponse i du suspect)
 * @param {string} difficulty
 * @param {string[]} [answers] textes des réponses du suspect, dans l'ordre
 */
export function telemetryBrief(telemetry, difficulty, answers = []) {
  const fields = VISIBLE[difficulty] ?? [];
  if (!fields.length || !telemetry.length) return null;

  const lines = [];
  const totals = {};
  telemetry.forEach((entry, i) => {
    if (!entry) return;
    const parts = fields.filter((f) => f in entry).map((f) => {
      if (f !== 'cps') totals[f] = (totals[f] ?? 0) + entry[f];
      return FIELDS[f](entry[f]);
    });
    if (parts.length) lines.push(`- Réponse ${i + 1} : ${parts.join(', ')}`);
  });
  if (!lines.length) return null;

  const totalParts = Object.entries(totals)
    .filter(([f]) => !['typingMs', 'thinkMs', 'charsTyped', 'mouseDistancePx'].includes(f))
    .map(([f, v]) => FIELDS[f](v));
  if (totalParts.length) lines.push(`- Cumul : ${totalParts.join(', ')}`);

  const alerts = telemetryAlerts(telemetry, fields, answers);
  lines.push('', alerts.length ? `ALERTES DU SYSTÈME :\n${alerts.join('\n')}` : 'ALERTES DU SYSTÈME : aucune.');
  return lines.join('\n');
}
