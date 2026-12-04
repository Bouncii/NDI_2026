import 'dotenv/config';
import app from './app.js';

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  const aiMode =
    process.env.GEMINI_MOCK === '1'
      ? 'MOCK'
      : process.env.GEMINI_API_KEY
        ? 'Gemini actif'
        : 'SANS CLÉ GEMINI';
  console.log(`API NDI 2026 prête sur http://localhost:${PORT} (${aiMode})`);
});