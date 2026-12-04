import { pool } from '../config/db.js';

export const enigmaRepository = {
  async findAll() {
    const [rows] = await pool.execute(
      'SELECT id, description, code FROM enigma ORDER BY id ASC'
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.execute(
      'SELECT id, description, code FROM enigma WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  },

  async create({ description, code }) {
    const [result] = await pool.execute(
      'INSERT INTO enigma (description, code) VALUES (?, ?)',
      [description, code]
    );
    return this.findById(result.insertId);
  },

  async update(id, { description, code }) {
    const [result] = await pool.execute(
      'UPDATE enigma SET description = ?, code = ? WHERE id = ?',
      [description, code, id]
    );
    if (result.affectedRows === 0) return null;
    return this.findById(id);
  },

  async remove(id) {
    const [result] = await pool.execute('DELETE FROM enigma WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
};