import express from 'express';
import cors from 'cors';
import { createGeminiRouter } from '../../shared/geminiRoute.js';
import { captchaApi, captchaStatic } from '../../captcha/server/index.js';
import routes from './routes/index.js';
import { errorHandler } from './middlewares/errors.middleware.js';

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(cors());

app.use('/api/gemini', createGeminiRouter(express));
app.use('/api/captcha', captchaApi);

app.use(express.json());
app.use('/uploads', express.static('uploads'));
app.use('/api', routes);

// Temp
app.get('/site', (req, res) => {
  res.type('html').send(`<!doctype html>
<html lang="fr">
  <head><meta charset="utf-8"><title>NDI 2026 — Accès autorisé</title></head>
  <body style="font-family:sans-serif;background:#111;color:#eee;padding:2rem">
    <h1>Accès autorisé</h1>
    <p>Interrogatoire validé. Ton futur site natif remplacera cette page sur <code>/site</code>.</p>
    <p><a href="/" style="color:#f5c469">Retourner au Captcha</a></p>
  </body>
</html>`);
});

app.use('/', captchaStatic);
app.get('/captcha', (req, res) => res.redirect(301, '/'));

app.use(errorHandler);

export default app;