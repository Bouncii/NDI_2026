import { inventionRepository } from '../repositories/invention.repository.js';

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
  if (!payload?.name?.trim()) {
    throw httpError(400, 'Le champ name est obligatoire.');
  }
  if (payload.annee && !/^\d{4}-\d{2}-\d{2}$/.test(String(payload.annee))) {
    throw httpError(400, 'Le champ annee doit être au format AAAA-MM-JJ.');
  }
  return {
    name: payload.name.trim(),
    description: payload.description ? String(payload.description).trim() : null,
    annee: payload.annee || null,
    image: payload.image ? String(payload.image).trim() : null,
    room_id: payload.room_id !== undefined && payload.room_id !== null ? Number(payload.room_id) : null,
  };
}

export const inventionService = {
  async list() {
    return inventionRepository.findAll();
  },

  async getById(id) {
    validateId(id);
    const item = await inventionRepository.findById(id);
    if (!item) throw httpError(404, 'Invention introuvable.');
    return item;
  },

  async create(payload) {
    return inventionRepository.create(validatePayload(payload));
  },

  async update(id, payload) {
    validateId(id);
    const updated = await inventionRepository.update(id, validatePayload(payload));
    if (!updated) throw httpError(404, 'Invention introuvable.');
    return updated;
  },

  async remove(id) {
    validateId(id);
    const deleted = await inventionRepository.remove(id);
    if (!deleted) throw httpError(404, 'Invention introuvable.');
  },
};