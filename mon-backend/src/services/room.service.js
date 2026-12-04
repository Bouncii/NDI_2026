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
};