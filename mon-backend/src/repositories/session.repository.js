import { pool } from '../config/db.js';

export const sessionRepository = {
  async create(tokenHash, userId, dureeJours) {
    await pool.execute(
      'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))',
      [tokenHash, userId, dureeJours]
    );
  },

  async findUserByTokenHash(tokenHash) {
    const [rows] = await pool.execute(
      `SELECT u.id, u.email, u.pseudo, u.time_total, u.sold, u.created_at
       FROM sessions s
       INNER JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > NOW()`,
      [tokenHash]
    );
    return rows[0] || null;
  },

  async remove(tokenHash) {
    await pool.execute('DELETE FROM sessions WHERE token_hash = ?', [tokenHash]);
  },

  async removeExpired() {
    await pool.execute('DELETE FROM sessions WHERE expires_at <= NOW()');
  },
};
