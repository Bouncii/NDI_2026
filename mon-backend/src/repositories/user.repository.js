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

  async findByEmailWithHash(email) {
    const [rows] = await pool.execute(
      'SELECT id, email, pseudo, time_total, sold, created_at, password_hash FROM users WHERE email = ?',
      [email]
    );
    return rows[0] || null;
  },

  async create({ email, pseudo, time_total = 0, sold = 0, password_hash = null }) {
    const [result] = await pool.execute(
      'INSERT INTO users (email, pseudo, time_total, sold, password_hash) VALUES (?, ?, ?, ?, ?)',
      [email, pseudo, time_total, sold, password_hash]
    );
    return this.findById(result.insertId);
  },

  async updateTimeTotal(userId, seconds) {
    await pool.execute('UPDATE users SET time_total = ? WHERE id = ?', [seconds, userId]);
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
      if (!user) throw httpError(404, 'Utilisateur introuvable.');

      const [[invention]] = await conn.execute(
        'SELECT id, name, description, annee, image, room_id, price FROM inventions WHERE id = ?',
        [inventionId]
      );
      if (!invention) throw httpError(404, 'Invention introuvable.');

      // Une carte n'est en vente qu'une fois l'énigme de sa salle résolue par le joueur.
      if (invention.room_id !== null && invention.room_id !== undefined) {
        const [[roomChecked]] = await conn.execute(
          'SELECT 1 AS done FROM checked_rooms WHERE id_room = ? AND user_id = ?',
          [invention.room_id, userId]
        );
        if (!roomChecked) {
          throw httpError(403, `Résolvez d'abord l'énigme de la salle ${String(invention.room_id).padStart(2, '0')}.`);
        }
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
        throw httpError(400, `Solde insuffisant (${currentSold} bons disponibles pour ${price} bons).`);
      }

      const newSold = Math.round((currentSold - price) * 100) / 100;

      await conn.execute('UPDATE users SET sold = ? WHERE id = ?', [newSold, userId]);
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
      if (!user) throw httpError(404, 'Utilisateur introuvable.');

      const currentSold = Number(user.sold ?? 0);
      const newSold = Math.round((currentSold + amount) * 100) / 100;

      if (newSold < 0) {
        throw httpError(
          400,
          `Solde insuffisant : impossible de retirer ${Math.abs(amount)} bons (solde actuel : ${currentSold} bons).`
        );
      }

      await conn.execute('UPDATE users SET sold = ? WHERE id = ?', [newSold, userId]);
      await conn.commit();

      return { ...user, sold: newSold };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },
};