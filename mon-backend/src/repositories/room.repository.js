import { pool } from '../config/db.js';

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
      'SELECT id, name, description, annee, image, room_id FROM inventions WHERE room_id = ? ORDER BY id ASC',
      [id]
    );

    return {
      id: room.id,
      enigma,
      inventions,
    };
  },

  async findByEnigmaId(enigmaId) {
    const [rows] = await pool.execute(
      'SELECT id, enigma_id FROM room WHERE enigma_id = ?',
      [enigmaId]
    );
    return rows;
  },

  async markRoomAsChecked(roomId, userId) {
    await pool.execute(
      'INSERT IGNORE INTO checked_rooms (id_room, user_id) VALUES (?, ?)',
      [roomId, userId]
    );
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
};