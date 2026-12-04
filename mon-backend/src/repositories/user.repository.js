import { pool } from "../config/db.js";

export const userRepository = {

  async getAll() {
    const [rows] = await pool.execute(
      'SELECT * FROM users ORDER BY id DESC'
    );
    return rows;
  },

  async getUserById(id) {
    const [rows] = await pool.execute(
        "SELECT * FROM users WHERE id=?", id
    );
    return rows[0] || null
  },

  async create({ email, pseudo, solde = 1}) {
    const [result] = await pool.execute(
      'INSERT INTO users (email, pseudo, solde) VALUES (?, ?, ?, ?)',
      [email, pseudo, solde, temps_total]
    );
    return this.getUserById(result.insertId);
  },

}

