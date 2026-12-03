import app from './app.js';
import { env } from './config/env.js';
import { pool, pingDbTest } from './config/db.js';

await pingDbTest();

const server = app.listen(env.port, () => {
  console.log(`API prête sur http://localhost:${env.port} (${env.nodeEnv})`);
});

async function shutdown(signal) {
  console.log(`Signal ${signal} reçu, fermeture propre...`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));