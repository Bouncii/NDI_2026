import { roomRepository } from '../repositories/room.repository.js';

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

export const roomService = {
  async getRoomDetails(id) {
    if (!Number.isInteger(id) || id <= 0) {
      throw httpError(400, 'ID de room invalide.');
    }

    const room = await roomRepository.findByIdWithDetails(id);
    if (!room) {
      throw httpError(404, 'Room introuvable.');
    }

    return room;
  },

  async getCheckedRoomsByUser(userId) {
    if (!Number.isInteger(userId) || userId <= 0) {
      throw httpError(400, 'ID utilisateur invalide.');
    }

    return roomRepository.findCheckedRoomsByUserId(userId);
  },

  async finishRoom(roomId, { user_id, code } = {}) {
    if (!Number.isInteger(roomId) || roomId <= 0) {
      throw httpError(400, 'ID de room invalide.');
    }

    const parsedUserId = Number(user_id);
    if (!Number.isInteger(parsedUserId) || parsedUserId <= 0) {
      throw httpError(400, 'Le champ user_id est obligatoire et doit être valide.');
    }

    if (code === undefined || code === null || String(code).trim() === '') {
      throw httpError(400, 'Le champ code est obligatoire.');
    }

    return roomRepository.finishRoom(roomId, parsedUserId, String(code).trim(), 300);
  },
};