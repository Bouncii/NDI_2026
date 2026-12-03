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

/** Renvoie un bloc texte pour le prompt, ou null si rien à montrer. */
export function telemetryBrief(telemetry, difficulty) {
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
  return lines.join('\n');
}
