/**
 * Pool de questions d'ouverture aléatoires de l'Inspecteur Turing.
 * Placée côté client en history[0] avec role: "inspector" (cf. CONTRACT.md).
 */

export const OPENERS = [
  "Asseyez-vous. Le magnétophone tourne. Racontez-moi un détail absurde de votre journée — quelque chose qu'une machine n'aurait jamais pensé à inventer.",
  "On ferme la porte. Avant de vous laisser passer, une question simple : quelle est la dernière petite bêtise que vous avez faite par pure étourderie ?",
  "Lumière dans les yeux, café froid sur la table. Dites-moi : quel bruit du quotidien vous agace le plus, et pourquoi ?",
  "Je n'ai pas toute la nuit, et vous non plus. Si vous deviez décrire l'odeur de votre dernier repas sans utiliser un seul mot de critique gastronomique, vous diriez quoi ?",
  "Un humain oublie toujours quelque chose. Qu'est-ce que vous avez oublié de faire cette semaine, même en vous jurant de ne pas l'oublier ?",
  "Installez-vous. Les machines répondent trop proprement. Parlez-moi d'un objet totalement inutile que vous gardez quand même chez vous.",
  "Le ruban tourne. Imaginez que votre téléphone tombe en panne pendant 24 heures : quelle serait votre toute première pensée honnête ?",
  "Je vous écoute. Quel est le dernier film, livre ou moment banal qui vous a fait soupirer d'agacement ou de soulagement ?",
  "Regardez-moi bien. Si je vous demande de me prouver que vous n'êtes pas un programme en une seule phrase bancale, vous tentez quoi ?",
  "Encore un qui prétend avoir un pouls… Dites-moi quel est votre pire réflexe le matin avant d'être vraiment réveillé.",
];

let lastIndex = -1;

export function pickRandomOpener() {
  if (OPENERS.length === 1) return OPENERS[0];
  let idx;
  do {
    idx = Math.floor(Math.random() * OPENERS.length);
  } while (idx === lastIndex);
  lastIndex = idx;
  return OPENERS[idx];
}
