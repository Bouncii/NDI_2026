import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ApiError } from './server/errors.js';
import { rateLimit } from './server/rateLimit.js';
import { interrogateRouter } from './server/routes/interrogate.js';
import { lawyerRouter } from './server/routes/lawyer.js';
import { MIN_TURNS, MAX_TURNS, DIFFICULTIES } from './server/rules.js';

try {
  process.loadEnvFile(); // .env optionnel (Node ≥ 20.12)
} catch {
  /* pas de .env : on utilise l'environnement tel quel */
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.disable('x-powered-by');

app.use(express.static(path.join(__dirname, 'public')));
app.use('/api', express.json({ limit: '32kb' }));

app.get('/api/health', (req, res) => res.json({ ok: true, mock: process.env.GEMINI_MOCK === '1' }));

app.get('/api/config', (req, res) => {
  res.json({
    mainSiteUrl: process.env.MAIN_SITE_URL || '/',
    minTurns: MIN_TURNS,
    maxTurns: MAX_TURNS,
    difficulties: DIFFICULTIES,
  });
});

app.use('/api', rateLimit({ windowMs: 60_000, max: 30 }), interrogateRouter, lawyerRouter);

app.use('/api', (req, res, next) => next(new ApiError(404, 'NOT_FOUND', `Route inconnue : ${req.method} ${req.originalUrl}`)));

// Gestionnaire d'erreurs : toujours { error: { code, message } }
app.use((err, req, res, next) => {
  let status = 500, code = 'INTERNAL', message = 'Erreur interne.';
  if (err instanceof ApiError) {
    ({ status, code, message } = err);
  } else if (err.type === 'entity.parse.failed') {
    status = 400; code = 'BAD_REQUEST'; message = 'JSON invalide.';
  } else if (err.type === 'entity.too.large') {
    status = 413; code = 'BAD_REQUEST'; message = 'Requête trop volumineuse.';
  }
  if (status >= 500) console.error(`[${code}]`, err.message);
  res.status(status).json({ error: { code, message } });
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  const mode = process.env.GEMINI_MOCK === '1' ? 'MOCK' : process.env.GEMINI_API_KEY ? 'Gemini' : 'SANS CLÉ API';
  console.log(`Inspecteur Turing en service sur http://localhost:${port} (${mode})`);
});
