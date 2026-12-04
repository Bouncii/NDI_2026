import 'dotenv/config';
import app from './app.js';
import { migrate } from './db/migrate.js';

const PORT = Number(process.env.PORT) || 3000;

try {
  await migrate();
} catch (err) {
  // Le captcha et les pages restent servis ; les routes de la base répondront 500.
  console.error('Migration de la base impossible :', err.message);
}

app.listen(PORT, () => {
  const aiMode =
    process.env.GEMINI_MOCK === '1'
      ? 'MOCK'
      : process.env.GEMINI_API_KEY
        ? 'Gemini actif'
        : 'SANS CLÉ GEMINI';
  console.log(`API NDI 2026 prête sur http://localhost:${PORT} (${aiMode})`);
  console.log(`Musée : http://localhost:${PORT}/site/`);
});
