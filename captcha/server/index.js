/**
 * Point d'entrée « branchable » du module captcha (Inspecteur Turing).
 *
 * Dans le serveur principal :
 *   import { captchaApi, captchaStatic } from './captcha/server/index.js';
 *   app.use('/api/captcha', captchaApi);   // GET config, GET health, POST interrogate, POST lawyer
 *   app.use('/captcha', captchaStatic);    // frontend (captcha/public)
 *
 * Le routeur est autonome : parseur JSON, limiteur de débit et gestionnaire d'erreurs inclus,
 * sans effet sur les autres routes du serveur. Il fonctionne dans une app Express 4 ou 5
 * (il utilise l'Express 5 du module captcha, qui gère les erreurs des handlers async).
 *
 * Variables d'environnement à définir dans le serveur principal :
 *   GEMINI_API_KEY, GEMINI_MODEL (opt.), GEMINI_MOCK (opt.), MAIN_SITE_URL (opt.)
 */
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { rateLimit } from '../../shared/rateLimit.js';
import { notFoundJson, jsonErrorHandler } from '../../shared/http.js';
import { interrogateRouter } from './routes/interrogate.js';
import { lawyerRouter } from './routes/lawyer.js';
import { MIN_TURNS, MAX_TURNS, DIFFICULTIES } from './rules.js';

export const PUBLIC_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');

export function createCaptchaApi({ maxPerMinute = 30 } = {}) {
  const api = express.Router();
  api.use(express.json({ limit: '32kb' }));

  api.get('/health', (req, res) => res.json({ ok: true, mock: process.env.GEMINI_MOCK === '1' }));

  api.get('/config', (req, res) => {
    res.json({
      mainSiteUrl: process.env.MAIN_SITE_URL || '/',
      minTurns: MIN_TURNS,
      maxTurns: MAX_TURNS,
      difficulties: DIFFICULTIES,
    });
  });

  // Limiteur propre au captcha : ne s'applique qu'aux routes qui appellent Gemini.
  api.use(['/interrogate', '/lawyer'], rateLimit({
    windowMs: 60_000,
    max: maxPerMinute,
    message: "Trop de requêtes. L'inspecteur a besoin d'un café.",
  }));
  api.use(interrogateRouter, lawyerRouter);

  api.use(notFoundJson());
  api.use(jsonErrorHandler());
  return api;
}

export const captchaApi = createCaptchaApi();
export const captchaStatic = express.static(PUBLIC_DIR);
