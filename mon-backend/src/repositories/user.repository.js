import { pool } from '../config/db.js';

export const userRepository = {
  async findAll() {
    const [rows] = await pool.execute(
      'SELECT id, email, pseudo, time_total, sold, created_at FROM users ORDER BY id DESC'
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.execute(
      'SELECT id, email, pseudo, time_total, sold, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  },

  async create({ email, pseudo, time_total = 0, sold = 0 }) {
    const [result] = await pool.execute(
      'INSERT INTO users (email, pseudo, time_total, sold) VALUES (?, ?, ?, ?)',
      [email, pseudo, time_total, sold]
    );
    return this.findById(result.insertId);
  },
};