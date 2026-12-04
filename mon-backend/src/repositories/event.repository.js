import { pool } from '../config/db.js';

export const eventRepository = {
  // INSERT IGNORE : un évènement déjà reçu (même id) est ignoré.
  async insertMany(events) {
    if (!events.length) return 0;
    const lignes = events.map(() => '(?, ?, ?, ?, ?, ?, ?)').join(', ');
    const valeurs = events.flatMap((e) => [e.id, e.joueur, e.user_id, e.type, e.salle, e.le, e.donnees]);
    const [result] = await pool.execute(
      `INSERT IGNORE INTO game_events (id, joueur, user_id, type, salle, le, donnees) VALUES ${lignes}`,
      valeurs
    );
    return result.affectedRows;
  },

  async findResolutions(userId) {
    const [rows] = await pool.execute(
      `SELECT salle, donnees FROM game_events
       WHERE user_id = ? AND type = 'salle_resolue'
       ORDER BY le ASC, recu_le ASC`,
      [userId]
    );
    return rows;
  },

  async countByType(userId) {
    const [rows] = await pool.execute(
      'SELECT type, COUNT(*) AS n FROM game_events WHERE user_id = ? GROUP BY type',
      [userId]
    );
    return Object.fromEntries(rows.map((r) => [r.type, Number(r.n)]));
  },
};
