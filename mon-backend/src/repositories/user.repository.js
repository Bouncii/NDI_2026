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
  }

}

