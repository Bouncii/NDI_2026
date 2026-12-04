import { pool } from '../config/db.js';

export const inventionRepository = {
  async findAll() {
    const [rows] = await pool.execute(
      'SELECT id, name, description, annee, image FROM inventions ORDER BY id DESC'
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.execute(
      'SELECT id, name, description, annee, image FROM inventions WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  },

  async create({ name, description = null, annee = null, image = null }) {
    const [result] = await pool.execute(
      'INSERT INTO inventions (name, description, annee, image) VALUES (?, ?, ?, ?)',
      [name, description, annee, image]
    );
    return this.findById(result.insertId);
  },

  async update(id, { name, description = null, annee = null, image = null }) {
    const [result] = await pool.execute(
      'UPDATE inventions SET name = ?, description = ?, annee = ?, image = ? WHERE id = ?',
      [name, description, annee, image, id]
    );
    if (result.affectedRows === 0) return null;
    return this.findById(id);
  },

  async remove(id) {
    const [result] = await pool.execute('DELETE FROM inventions WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
};