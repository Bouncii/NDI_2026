import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { createGeminiRouter } from '../../shared/geminiRoute.js';
import { captchaApi, captchaStatic } from '../../captcha/server/index.js';
import routes from './routes/index.js';
import { errorHandler } from './middlewares/errors.middleware.js';

// Le musée (pages HTML, css/ et js/ à la racine du dépôt) est servi sous /site/ ; le captcha,
// sur /, y mène après l'interrogatoire (MAIN_SITE_URL).
const SITE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PAGES = ['index', 'salle', 'boutique', 'classeur', 'gambling', 'compte'];
if (!process.env.MAIN_SITE_URL) process.env.MAIN_SITE_URL = '/site/';

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(cors());

app.use('/api/gemini', createGeminiRouter(express));
app.use('/api/captcha', captchaApi);

app.use(express.json());
app.use('/uploads', express.static('uploads'));
app.use('/api', routes);

// Seuls les fichiers du musée sont servis : jamais le reste du dépôt (.env, mon-backend…).
const site = express.Router();
site.use('/css', express.static(path.join(SITE_DIR, 'css'), { index: false }));
site.use('/js', express.static(path.join(SITE_DIR, 'js'), { index: false }));
site.use('/loader-2d', express.static(path.join(SITE_DIR, 'loader-2d'), { index: false }));
site.use('/loader-3d', express.static(path.join(SITE_DIR, 'loader-3d'), { index: false }));
site.get('/', (req, res) => res.sendFile(path.join(SITE_DIR, 'index.html')));
for (const page of PAGES) {
  site.get(`/${page}.html`, (req, res) => res.sendFile(path.join(SITE_DIR, `${page}.html`)));
}

// « /site » sans barre finale : les liens relatifs des pages (boutique.html…) seraient faux.
app.use((req, res, next) => {
  if (req.path !== '/site') return next();
  const query = req.originalUrl.slice(req.originalUrl.indexOf('/site') + 5);
  res.redirect(301, `/site/${query}`);
});
app.use('/site', site);

app.use('/', captchaStatic);
app.get('/captcha', (req, res) => res.redirect(301, '/'));

app.use(errorHandler);

export default app;
