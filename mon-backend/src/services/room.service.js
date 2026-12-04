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
    if (!room) throw httpError(404, 'Room introuvable.');
    return room;
  },

  async getCheckedRoomsByUser(userId) {
    if (!Number.isInteger(userId) || userId <= 0) {
      throw httpError(400, 'ID utilisateur invalide.');
    }
    return roomRepository.findCheckedRoomsByUserId(userId);
  },

  async finishRoom(roomId, { user_id, code, annees } = {}, currentUser = null) {
    if (!Number.isInteger(roomId) || roomId <= 0) {
      throw httpError(400, 'ID de room invalide.');
    }

    // Sans user_id, la salle est terminée pour le joueur connecté.
    const parsedUserId = user_id === undefined || user_id === null || user_id === ''
      ? Number(currentUser?.id)
      : Number(user_id);
    if (!Number.isInteger(parsedUserId) || parsedUserId <= 0) {
      throw httpError(400, 'Le champ user_id est obligatoire et doit être valide.');
    }
    if (currentUser && parsedUserId !== Number(currentUser.id)) {
      throw httpError(403, 'Accès refusé : ce compte n’est pas le vôtre.');
    }

    const codePropre = code === undefined || code === null || String(code).trim() === ''
      ? null
      : String(code).trim();
    if (codePropre === null && !Array.isArray(annees)) {
      throw httpError(400, 'Le champ code est obligatoire.');
    }

    return roomRepository.finishRoom(roomId, parsedUserId, { code: codePropre, annees: annees ?? null }, 300);
  },
};
