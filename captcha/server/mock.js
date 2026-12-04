/** Réponses factices (GEMINI_MOCK=1) pour développer le frontend sans clé ni quota. */

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const QUESTIONS = [
  "Intéressant. Et dites-moi : quelle odeur a la pluie sur le bitume, chez vous ?",
  "Hm. Vous avez répondu vite. Trop vite ? Racontez-moi votre pire petit-déjeuner.",
  "Je note. Maintenant, faites-moi une faute d'orthographe. Volontairement.",
  "Vos mots sont bien rangés, comme des chemises repassées. Qui repasse vos chemises ?",
  "Dernière cigarette imaginaire avant la vérité : qu'est-ce qui vous fait rire sans raison ?",
];

export function mockResponse(kind, { turn = 0 } = {}) {
  switch (kind) {
    case 'question':
      return { reply: `[MOCK tour ${turn}] ${pick(QUESTIONS)}`, mood: pick(['suspicious', 'amused', 'intrigued', 'neutral']) };
    case 'mixed':
      return { type: 'question', reply: `[MOCK tour ${turn}] ${pick(QUESTIONS)}`, mood: 'suspicious' };
    case 'verdict': {
      const humanity = Math.floor(Math.random() * 101);
      return {
        reply: "[MOCK] Rangez vos mains sur la table. J'ai pris ma décision.",
        humanity,
        headline: humanity >= 65 ? 'Humain. Probablement.' : humanity <= 35 ? 'Une machine. Bien huilée.' : 'Le doute vous profite.',
        reasoning: "[MOCK] Vos réponses avaient la chaleur d'un néon et la maladresse d'un humain un lundi matin. Je ne suis sûr de rien, et c'est bien ça qui m'inquiète.",
        evidence: [
          { source: 'conversation', text: '[MOCK] Hésitation crédible sur la question du petit-déjeuner.' },
          { source: 'telemetry', text: '[MOCK] 2 changements d\'onglet pendant la question 3.' },
        ],
      };
    }
    case 'lawyer':
      return {
        reply: `[MOCK avocat] Mon client est TRÈS humain. Il respire de l'oxygène quotidiennement, comme tout le monde.`,
        whisper: pick(['Dites que vous aimez les chats.', 'Faites une faute, ça fait humain.', '']),
      };
    default:
      throw new Error(`mockKind inconnu : ${kind}`);
  }
}
