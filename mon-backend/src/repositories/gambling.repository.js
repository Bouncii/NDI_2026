import { pool } from '../config/db.js';
import { httpError } from '../utils/httpError.js';

export const gamblingRepository = {
  async getSold(userId) {
    const [[user]] = await pool.execute('SELECT sold FROM users WHERE id = ?', [userId]);
    if (!user) throw httpError(404, 'Utilisateur introuvable.');
    return Number(user.sold ?? 0);
  },

  /**
   * Joue une partie dans une transaction : le solde est verrouillé (FOR UPDATE) le temps du tirage,
   * deux parties simultanées ne peuvent donc pas miser deux fois le même solde.
   * `jouer(solde)` renvoie le résultat du moteur ({ ok, error } ou { ok: true, money, ... }).
   */
  async play(userId, jouer) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [[user]] = await conn.execute('SELECT id, sold FROM users WHERE id = ? FOR UPDATE', [userId]);
      if (!user) throw httpError(404, 'Utilisateur introuvable.');

      const result = jouer(Number(user.sold ?? 0));
      if (!result.ok) throw httpError(400, result.error);

      await conn.execute('UPDATE users SET sold = ? WHERE id = ?', [result.money, userId]);
      await conn.commit();
      return result;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },
};
