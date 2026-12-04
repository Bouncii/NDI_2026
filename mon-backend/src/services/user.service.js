import { userRepository } from '../repositories/user.repository.js';
import { sessionRepository } from '../repositories/session.repository.js';
import { hashPassword, verifyPassword, newToken, hashToken } from '../utils/password.js';
import { httpError } from '../utils/httpError.js';

// Solde d'un nouveau joueur, le même que celui du musée hors ligne (js/magasin.js).
export const SOLDE_DEPART = 50;
const DUREE_SESSION_JOURS = 30;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateId(id, label = 'ID') {
  if (!Number.isInteger(id) || id <= 0) {
    throw httpError(400, `${label} invalide.`);
  }
}

async function ouvrirSession(user) {
  const token = newToken();
  await sessionRepository.create(hashToken(token), user.id, DUREE_SESSION_JOURS);
  // Ménage discret des sessions expirées.
  sessionRepository.removeExpired().catch(() => {});
  return { user, token };
}

export const userService = {
  async listUsers() {
    return userRepository.findAll();
  },

  async getUser(userId) {
    validateId(userId, 'ID utilisateur');
    const user = await userRepository.findById(userId);
    if (!user) throw httpError(404, 'Utilisateur introuvable.');
    return user;
  },

  // Inscription : le solde de départ est fixé par le serveur, jamais par le client.
  async createUser({ email, pseudo, password } = {}) {
    const mail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const nom = typeof pseudo === 'string' ? pseudo.trim() : '';
    if (!mail || !nom) {
      throw httpError(400, 'Les champs email et pseudo sont obligatoires.');
    }
    if (mail.length > 255 || !EMAIL.test(mail)) {
      throw httpError(400, 'Adresse e-mail invalide.');
    }
    if (nom.length < 2 || nom.length > 100) {
      throw httpError(400, 'Le pseudo doit faire entre 2 et 100 caractères.');
    }
    if (typeof password !== 'string' || password.length < 6 || password.length > 128) {
      throw httpError(400, 'Le mot de passe doit faire entre 6 et 128 caractères.');
    }

    try {
      const user = await userRepository.create({
        email: mail,
        pseudo: nom,
        time_total: 0,
        sold: SOLDE_DEPART,
        password_hash: await hashPassword(password),
      });
      return ouvrirSession(user);
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        throw httpError(409, 'Cet email est déjà utilisé.');
      }
      throw err;
    }
  },

  async login({ email, password } = {}) {
    const mail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!mail || typeof password !== 'string' || !password) {
      throw httpError(400, 'Email et mot de passe obligatoires.');
    }
    const found = await userRepository.findByEmailWithHash(mail);
    const ok = found ? await verifyPassword(password, found.password_hash) : false;
    if (!ok) throw httpError(401, 'Email ou mot de passe incorrect.');
    const { password_hash: _ignored, ...user } = found;
    return ouvrirSession(user);
  },

  async logout(token) {
    if (token) await sessionRepository.remove(hashToken(token));
  },

  async getUserCards(userId) {
    validateId(userId, 'ID utilisateur');
    const user = await userRepository.findById(userId);
    if (!user) throw httpError(404, 'Utilisateur introuvable.');
    return userRepository.findCardsByUserId(userId);
  },

  async buyInvention(userId, inventionId) {
    validateId(userId, 'ID utilisateur');
    const parsedInventionId = Number(inventionId);
    validateId(parsedInventionId, 'ID invention');
    return userRepository.buyInvention(userId, parsedInventionId);
  },

  async adjustSold(userId, amount) {
    validateId(userId, 'ID utilisateur');

    if (
      amount === undefined ||
      amount === null ||
      typeof amount === 'boolean' ||
      String(amount).trim() === '' ||
      !Number.isFinite(Number(amount))
    ) {
      throw httpError(400, 'Le champ amount doit être un nombre valide (ex: 50 ou -15).');
    }

    return userRepository.updateSoldByDelta(userId, Number(amount));
  },
};
