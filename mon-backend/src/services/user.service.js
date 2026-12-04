import { userRepository } from '../repositories/user.repository.js';

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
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
        sold: sold !== null && sold !== undefined ? Number(sold) : null,
      });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        throw httpError(409, 'Cet email est déjà utilisé.');
      }
      throw err;
    }
  },
};