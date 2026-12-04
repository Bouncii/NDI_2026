import { enigmaRepository } from '../repositories/enigma.repository.js';
import { roomRepository } from '../repositories/room.repository.js';

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function validateId(id) {
  if (!Number.isInteger(id) || id <= 0) {
    throw httpError(400, 'ID invalide.');
  }
}

function validatePayload(payload) {
  if (!payload?.description?.trim()) {
    throw httpError(400, 'Le champ description est obligatoire.');
  }
  const code = payload?.code !== undefined ? String(payload.code).trim() : '';
  if (!code || code.length > 4) {
    throw httpError(400, 'Le champ code est obligatoire (4 caractères maximum).');
  }
  return {
    description: payload.description.trim(),
    code,
  };
}

export const enigmaService = {
  async list() {
    return enigmaRepository.findAll();
  },

  async getById(id) {
    validateId(id);
    const item = await enigmaRepository.findById(id);
    if (!item) throw httpError(404, 'Énigme introuvable.');
    return item;
  },

  async create(payload) {
    return enigmaRepository.create(validatePayload(payload));
  },

  async update(id, payload) {
    validateId(id);
    const updated = await enigmaRepository.update(id, validatePayload(payload));
    if (!updated) throw httpError(404, 'Énigme introuvable.');
    return updated;
  },

  async remove(id) {
    validateId(id);
    const deleted = await enigmaRepository.remove(id);
    if (!deleted) throw httpError(404, 'Énigme introuvable.');
  },

  async checkCode(idEnigma, code, userId = null) {
    const parsedId = Number(idEnigma);
    if (!Number.isInteger(parsedId) || parsedId <= 0 || !code) {
      throw httpError(400, 'Les paramètres query id_enigma et code sont obligatoires.');
    }

    const parsedUserId = userId !== null && userId !== undefined && userId !== ''
      ? Number(userId)
      : null;

    if (parsedUserId !== null && (!Number.isInteger(parsedUserId) || parsedUserId <= 0)) {
      throw httpError(400, 'Le paramètre user_id est invalide.');
    }

    const enigma = await enigmaRepository.findById(parsedId);
    if (!enigma) {
      throw httpError(404, 'Énigme introuvable.');
    }

    const valid = String(enigma.code).trim() === String(code).trim();
    let roomId = null;

    if (valid && parsedUserId !== null) {
      const rooms = await roomRepository.findByEnigmaId(enigma.id);
      for (const room of rooms) {
        await roomRepository.markRoomAsChecked(room.id, parsedUserId);
      }
      roomId = rooms[0]?.id ?? null;
    }

    return {
      valid,
      id_enigma: enigma.id,
      room_id: roomId,
    };
  },
};