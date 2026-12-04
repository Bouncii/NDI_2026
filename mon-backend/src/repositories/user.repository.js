import { pool } from '../config/db.js';

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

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

  async findCardsByUserId(userId) {
    const [rows] = await pool.execute(
      `SELECT i.id, i.name, i.description, i.annee, i.image, i.room_id, i.price
       FROM user_cards uc
       INNER JOIN inventions i ON i.id = uc.id_card
       WHERE uc.id_user = ?
       ORDER BY i.id ASC`,
      [userId]
    );
    return rows;
  },

  async buyInvention(userId, inventionId) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [[user]] = await conn.execute(
        'SELECT id, pseudo, sold FROM users WHERE id = ? FOR UPDATE',
        [userId]
      );
      if (!user) {
        throw httpError(404, 'Utilisateur introuvable.');
      }

      const [[invention]] = await conn.execute(
        'SELECT id, name, description, annee, image, room_id, price FROM inventions WHERE id = ?',
        [inventionId]
      );
      if (!invention) {
        throw httpError(404, 'Invention introuvable.');
      }

      const [[alreadyOwned]] = await conn.execute(
        'SELECT 1 AS owned FROM user_cards WHERE id_user = ? AND id_card = ?',
        [userId, inventionId]
      );
      if (alreadyOwned) {
        throw httpError(409, 'Cet utilisateur possède déjà cette invention.');
      }

      const currentSold = Number(user.sold ?? 0);
      const price = Number(invention.price ?? 0);

      if (currentSold < price) {
        throw httpError(400, `Solde insuffisant (${currentSold} € disponibles pour ${price} €).`);
      }

      const newSold = Math.round((currentSold - price) * 100) / 100;

      await conn.execute(
        'UPDATE users SET sold = ? WHERE id = ?',
        [newSold, userId]
      );

      await conn.execute(
        'INSERT INTO user_cards (id_user, id_card) VALUES (?, ?)',
        [userId, inventionId]
      );

      await conn.commit();

      return {
        message: 'Achat effectué avec succès.',
        user_id: user.id,
        new_sold: newSold,
        card: invention,
      };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  async updateSoldByDelta(userId, amount) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [[user]] = await conn.execute(
        'SELECT id, email, pseudo, time_total, sold, created_at FROM users WHERE id = ? FOR UPDATE',
        [userId]
      );
      if (!user) {
        throw httpError(404, 'Utilisateur introuvable.');
      }

      const currentSold = Number(user.sold ?? 0);
      const newSold = Math.round((currentSold + amount) * 100) / 100;

      if (newSold < 0) {
        throw httpError(400, `Solde insuffisant : impossible de retirer ${Math.abs(amount)} € (solde actuel : ${currentSold} €).`);
      }

      await conn.execute(
        'UPDATE users SET sold = ? WHERE id = ?',
        [newSold, userId]
      );

      await conn.commit();

      return {
        ...user,
        sold: newSold,
      };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },
};