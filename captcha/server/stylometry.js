/**
 * Indices stylométriques calculés côté serveur sur les réponses du suspect.
 * Ils ne dépendent que du TEXTE : ils sont donc fournis dans toutes les difficultés.
 * But : détecter une réponse d'IA même recopiée à la main (télémétrie "humaine").
 * Ce sont des indices bruts ; c'est l'inspecteur (LLM) qui les interprète.
 */

// Tournures et connecteurs typiques des assistants IA (français)
const AI_PATTERNS = [
  /\ben tant que\b/i,
  /\bil est (important|essentiel|crucial) de\b/i,
  /\b(cependant|néanmoins|toutefois|en outre|par ailleurs|de plus|ainsi|en somme|en définitive|en conclusion|globalement)\b/i,
  /\b(d'une part|d'autre part|d'abord|ensuite|enfin)\b/i,
  /\b(cela dépend|tout dépend|chacun|selon les personnes|il convient)\b/i,
  /\b(n'hésitez pas|je serais ravi|bonne question|excellente question)\b/i,
  /\b(souvenirs? (chaleureux|réconfortants?)|nostalgie|apaisant|réconfortant|chaleureu(x|se))\b/i,
  /\b(je dirais que|personnellement,)\b/i,
];

// Marqueurs d'écriture spontanée / argotique
const HUMAN_PATTERNS = [
  /\b(mdr|ptdr|lol|jsp|jpp|tkt|stp|svp|bcp|pk|pcq|psk|ptn|wsh|frr|osef|bref|bah|ben|bon bah|genre|trop|grave|chui|jsuis|j'sais|chais|ouais|nan|euh+|heu+|hmm+|bof)\b/i,
  /([!?])\1{1,}/, // !!! ou ???
  /(\p{L})\1{2,}/u, // nooon, ouiii
  /[:;]-?[)(DpP]|xD|\^\^/, // smileys
];

const TYPO_CHARS = /[’«»—–…]/g; // caractères qu'on tape rarement à la main

function countMatches(text, patterns) {
  return patterns.reduce((n, re) => n + (re.test(text) ? 1 : 0), 0);
}

function words(text) {
  return text.split(/\s+/).filter(Boolean);
}

function isFormal(text) {
  const t = text.trim();
  return /^[\p{Lu}«"]/u.test(t) && /[.!?…»"]$/.test(t);
}

/** Renvoie un bloc texte d'indices, ou null s'il n'y a aucune réponse exploitable. */
export function stylometryBrief(history) {
  const answers = history
    .filter((m) => m.role === 'suspect' && m.text !== '[silence]')
    .map((m) => m.text);
  if (!answers.length) return null;

  const lengths = answers.map((a) => words(a).length);
  const avg = lengths.reduce((s, n) => s + n, 0) / lengths.length;
  const variance = lengths.reduce((s, n) => s + (n - avg) ** 2, 0) / lengths.length;
  const cv = avg > 0 ? Math.sqrt(variance) / avg : 0; // régularité des longueurs

  const formal = answers.filter(isFormal).length;
  const aiHits = answers.reduce((s, a) => s + countMatches(a, AI_PATTERNS), 0);
  const humanHits = answers.reduce((s, a) => s + countMatches(a, HUMAN_PATTERNS), 0);
  const typoChars = answers.reduce((s, a) => s + (a.match(TYPO_CHARS)?.length ?? 0), 0);
  const multiSentence = answers.filter((a) => (a.match(/[.!?…](\s|$)/g)?.length ?? 0) >= 2).length;
  const longAnswers = lengths.filter((n) => n >= 25).length;

  const n = answers.length;
  const lines = [
    `- ${n} réponse(s), longueur moyenne ${avg.toFixed(0)} mots (min ${Math.min(...lengths)}, max ${Math.max(...lengths)})` +
      (n >= 3 ? `, régularité des longueurs ${cv < 0.35 ? 'TRÈS régulière' : cv < 0.7 ? 'moyenne' : 'irrégulière'}` : ''),
    `- ${longAnswers}/${n} réponse(s) de 25 mots ou plus ; ${multiSentence}/${n} réponse(s) en plusieurs phrases construites`,
    `- ${formal}/${n} réponse(s) qui commencent par une majuscule ET finissent par une ponctuation`,
    `- Tournures/connecteurs typiques d'IA repérés : ${aiHits}`,
    `- Marqueurs spontanés (argot, abréviations, "euh", smileys, !!!, lettres répétées) : ${humanHits}`,
    `- Caractères typographiques rarement tapés à la main (’ « » — …) : ${typoChars}`,
  ];
  return lines.join('\n');
}
