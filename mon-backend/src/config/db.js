import mysql from 'mysql2/promise';

export const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  database: process.env.DB_NAME || 'ndi_2026',
  user: process.env.DB_USER || 'ndi_user',
  password: process.env.DB_PASSWORD || 'ndi_pass_change_me',
  charset: 'utf8mb4',
  // Les colonnes DATE arrivent en texte (« 2007-01-01 ») : pas de décalage de fuseau sur l'année.
  dateStrings: ['DATE'],
};

export const pool = mysql.createPool({
  ...dbConfig,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export async function pingDatabase() {
  const conn = await pool.getConnection();
  try {
    await conn.ping();
  } finally {
    conn.release();
  }
}
