import { pool } from '../config/db.js';

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

export const roomRepository = {
  async findByIdWithDetails(id) {
    const [[room]] = await pool.execute(
      'SELECT id, enigma_id FROM room WHERE id = ?',
      [id]
    );
    if (!room) return null;

    let enigma = null;
    if (room.enigma_id) {
      const [[enigmaRow]] = await pool.execute(
        'SELECT id, description FROM enigma WHERE id = ?',
        [room.enigma_id]
      );
      enigma = enigmaRow || null;
    }

    const [inventions] = await pool.execute(
      'SELECT id, name, description, annee, image, room_id, price FROM inventions WHERE room_id = ? ORDER BY id ASC',
      [id]
    );

    return {
      id: room.id,
      enigma,
      inventions,
    };
  },

  async findCheckedRoomsByUserId(userId) {
    const [rows] = await pool.execute(
      `SELECT r.id, r.enigma_id, e.description AS enigma_description
       FROM checked_rooms cr
       INNER JOIN room r ON r.id = cr.id_room
       LEFT JOIN enigma e ON e.id = r.enigma_id
       WHERE cr.user_id = ?
       ORDER BY r.id ASC`,
      [userId]
    );
    return rows;
  },

  async finishRoom(roomId, userId, code, reward = 300) {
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

      const [[room]] = await conn.execute(
        'SELECT id, enigma_id FROM room WHERE id = ?',
        [roomId]
      );
      if (!room) {
        throw httpError(404, 'Room introuvable.');
      }
      if (!room.enigma_id) {
        throw httpError(400, 'Aucune énigme associée à cette room.');
      }

      const [[enigma]] = await conn.execute(
        'SELECT id, code FROM enigma WHERE id = ?',
        [room.enigma_id]
      );
      if (!enigma) {
        throw httpError(404, 'Énigme associée introuvable.');
      }

      if (String(enigma.code).trim() !== String(code).trim()) {
        throw httpError(400, 'Code d’énigme incorrect.');
      }

      const [[alreadyChecked]] = await conn.execute(
        'SELECT 1 AS done FROM checked_rooms WHERE id_room = ? AND user_id = ?',
        [room.id, user.id]
      );

      const currentSold = Number(user.sold ?? 0);

      if (alreadyChecked) {
        await conn.commit();
        return {
          completed: true,
          already_completed: true,
          message: 'Salle déjà terminée : aucun crédit supplémentaire ajouté.',
          room_id: room.id,
          user_id: user.id,
          reward_added: 0,
          new_sold: currentSold,
        };
      }

      const newSold = Math.round((currentSold + reward) * 100) / 100;

      await conn.execute(
        'INSERT INTO checked_rooms (id_room, user_id) VALUES (?, ?)',
        [room.id, user.id]
      );

      await conn.execute(
        'UPDATE users SET sold = ? WHERE id = ?',
        [newSold, user.id]
      );

      await conn.commit();

      return {
        completed: true,
        already_completed: false,
        message: `Salle terminée ! +${reward} crédits ajoutés.`,
        room_id: room.id,
        user_id: user.id,
        reward_added: reward,
        new_sold: newSold,
      };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },
};