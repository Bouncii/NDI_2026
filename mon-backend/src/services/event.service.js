import { pool } from '../config/db.js';
import { eventRepository } from '../repositories/event.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { httpError } from '../utils/httpError.js';

const MAX_PAR_LOT = 100;
const TYPE = /^[a-z_]{1,64}$/;
const SALLE = /^room-\d{2}$/;

// « 2026-12-04T00:41:07.512Z » → « 2026-12-04 00:41:07 » (UTC), ou null si la date est invalide.
function versDatetime(iso) {
  if (typeof iso !== 'string') return null;
  const instant = new Date(iso);
  if (Number.isNaN(instant.getTime())) return null;
  return instant.toISOString().slice(0, 19).replace('T', ' ');
}

function nettoyer(evenement, utilisateur) {
  if (!evenement || typeof evenement !== 'object') return null;
  const { id, joueur, type, salle = null, le, donnees = {} } = evenement;
  if (typeof id !== 'string' || !id || id.length > 64) return null;
  if ((typeof joueur !== 'string' && typeof joueur !== 'number') || !String(joueur) || String(joueur).length > 64) return null;
  if (typeof type !== 'string' || !TYPE.test(type)) return null;
  if (salle !== null && (typeof salle !== 'string' || !SALLE.test(salle))) return null;
  const date = versDatetime(le);
  if (!date) return null;
  let texte = null;
  try {
    texte = JSON.stringify(donnees ?? {});
  } catch (_err) {
    return null;
  }
  if (texte.length > 4000) return null;

  // L'évènement n'est rattaché au compte que s'il a été noté par ce même joueur.
  const userId = utilisateur && String(joueur) === String(utilisateur.id) ? utilisateur.id : null;
  return { id, joueur: String(joueur), user_id: userId, type, salle, le: date, donnees: texte };
}

// Temps de jeu du compte : somme des durées de la première résolution de chaque salle (en s).
async function recalculerTemps(userId) {
  const lignes = await eventRepository.findResolutions(userId);
  const premieres = new Map();
  for (const { salle, donnees } of lignes) {
    if (!salle || premieres.has(salle)) continue;
    let duree = 0;
    try {
      duree = Number(JSON.parse(donnees)?.dureeMs) || 0;
    } catch (_err) {
      duree = 0;
    }
    premieres.set(salle, Math.max(0, duree));
  }
  const totalMs = [...premieres.values()].reduce((a, b) => a + b, 0);
  await userRepository.updateTimeTotal(userId, Math.round(totalMs / 1000));
}

export const eventService = {
  // Les évènements mal formés sont écartés sans refuser le lot (sinon la file du navigateur bloque).
  async enregistrer(corps, utilisateur) {
    const recus = Array.isArray(corps?.evenements) ? corps.evenements.slice(0, MAX_PAR_LOT) : [];
    const propres = recus.map((e) => nettoyer(e, utilisateur)).filter(Boolean);
    const enregistres = await eventRepository.insertMany(propres);
    if (utilisateur && propres.some((e) => e.user_id && e.type === 'salle_resolue')) {
      await recalculerTemps(utilisateur.id);
    }
    return { recus: recus.length, enregistres, ecartes: recus.length - propres.length };
  },

  async wrapped(userId) {
    const user = await userRepository.findById(userId);
    if (!user) throw httpError(404, 'Utilisateur introuvable.');

    const [[{ cartes }]] = await pool.execute(
      'SELECT COUNT(*) AS cartes FROM user_cards WHERE id_user = ?',
      [userId]
    );
    const [[{ cartesTotal }]] = await pool.execute(
      `SELECT COUNT(*) AS cartesTotal FROM inventions i
       INNER JOIN room r ON r.id = i.room_id
       WHERE r.enigma_id IS NOT NULL`
    );
    const [salles] = await pool.execute(
      'SELECT id_room FROM checked_rooms WHERE user_id = ? ORDER BY id_room ASC',
      [userId]
    );
    const [[{ sallesTotal }]] = await pool.execute('SELECT COUNT(*) AS sallesTotal FROM room');
    // Classement : plus de salles terminées d'abord, puis le moins de temps.
    const [[{ devant }]] = await pool.execute(
      `SELECT COUNT(*) AS devant FROM (
         SELECT u.id, u.time_total, COUNT(cr.id_room) AS nb
         FROM users u LEFT JOIN checked_rooms cr ON cr.user_id = u.id
         GROUP BY u.id, u.time_total
       ) t
       WHERE t.nb > ? OR (t.nb = ? AND t.time_total < ?)`,
      [salles.length, salles.length, Number(user.time_total) || 0]
    );

    return {
      joueur: { id: user.id, pseudo: user.pseudo, inscritLe: user.created_at },
      solde: Number(user.sold ?? 0),
      tempsTotalSecondes: Number(user.time_total) || 0,
      sallesTerminees: salles.map((s) => s.id_room),
      sallesTotal: Number(sallesTotal),
      cartes: Number(cartes),
      cartesTotal: Number(cartesTotal),
      classement: Number(devant) + 1,
      evenements: await eventRepository.countByType(userId),
    };
  },
};
