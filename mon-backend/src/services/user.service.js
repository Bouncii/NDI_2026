import { userRepository } from '../repositories/user.repository.js';

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function validateId(id, label = 'ID') {
  if (!Number.isInteger(id) || id <= 0) {
    throw httpError(400, `${label} invalide.`);
  }
}

export const userService = {
  async listUsers() {
    return userRepository.findAll();
  },

  async createUser({ email, pseudo, time_total = 0, sold = 0 }) {
    if (!email?.trim() || !pseudo?.trim()) {
      throw httpError(400, 'Les champs email et pseudo sont obligatoires.');
    }

    try {
      return await userRepository.create({
        email: email.trim().toLowerCase(),
        pseudo: pseudo.trim(),
        time_total: Number(time_total) || 0,
        sold: sold !== null && sold !== undefined ? Number(sold) : 0,
      });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        throw httpError(409, 'Cet email est déjà utilisé.');
      }
      throw err;
    }
  },

  async getUserCards(userId) {
    validateId(userId, 'ID utilisateur');
    const user = await userRepository.findById(userId);
    if (!user) {
      throw httpError(404, 'Utilisateur introuvable.');
    }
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
      throw httpError(400, 'Le champ amount doit être un nombre valide (ex: 20 ou -15).');
    }

    return userRepository.updateSoldByDelta(userId, Number(amount));
  },
};