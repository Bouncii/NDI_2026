/**
 * Serveur autonome (développement local / démo du module captcha seul).
 * En intégration, le serveur principal importe plutôt `./server/index.js` (voir ce fichier).
 */
import express from 'express';
import { captchaApi, captchaStatic } from './server/index.js';
import { createGeminiRouter } from '../shared/geminiRoute.js';
import { notFoundJson, jsonErrorHandler } from '../shared/http.js';

try {
  process.loadEnvFile(); // .env optionnel (Node ≥ 20.12)
} catch {
  /* pas de .env : on utilise l'environnement tel quel */
}

const app = express();
app.disable('x-powered-by');

// Route Gemini générique pour les autres équipes (voir shared/README.md)
app.use('/api/gemini', createGeminiRouter(express));

// API du captcha
app.use('/api/captcha', captchaApi);
// Alias TEMPORAIRE : le frontend appelle encore /api/config, /api/interrogate, /api/lawyer.
// À supprimer quand public/js/api.js utilisera /api/captcha.
app.use('/api', captchaApi);

app.use('/api', notFoundJson());

// Frontend du captcha
app.use('/captcha', captchaStatic);
app.use('/', captchaStatic);

app.use(jsonErrorHandler());

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  const mode = process.env.GEMINI_MOCK === '1' ? 'MOCK' : process.env.GEMINI_API_KEY ? 'Gemini' : 'SANS CLÉ API';
  console.log(`Serveur NDI en service sur http://localhost:${port} (${mode})`);
  console.log(`  captcha : http://localhost:${port}/captcha/   API : /api/captcha/*   Gemini générique : POST /api/gemini`);
});
