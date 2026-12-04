/**
 * Convertit l'historique du jeu en `contents` Gemini.
 * selfRole = le personnage joué par le modèle ('inspector' ou 'suspect').
 * Gemini veut des rôles alternés commençant par 'user' : on fusionne et on ajoute des notes de scène.
 */
export function toGeminiContents(history, { selfRole, opening, closing }) {
  const contents = [];
  const push = (role, text) => {
    const prev = contents[contents.length - 1];
    if (prev && prev.role === role) prev.parts[0].text += `\n\n${text}`;
    else contents.push({ role, parts: [{ text }] });
  };

  for (const m of history) {
    const role = m.role === selfRole ? 'model' : 'user';
    if (!contents.length && role === 'model' && opening) push('user', opening);
    push(role, m.text);
  }
  if (closing) push('user', closing);
  return contents;
}
