import { inventionService } from '../services/invention.service.js';

export const inventionController = {
  async getAll(req, res, next) {
    try {
      res.json(await inventionService.list());
    } catch (err) {
      next(err);
    }
  },

  async getOne(req, res, next) {
    try {
      res.json(await inventionService.getById(Number(req.params.id)));
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const created = await inventionService.create(req.body);
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const updated = await inventionService.update(Number(req.params.id), req.body);
      res.json(updated);
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      await inventionService.remove(Number(req.params.id));
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
};