import { enigmaService } from '../services/enigma.service.js';

export const enigmaController = {
  async getAll(req, res, next) {
    try {
      res.json(await enigmaService.list());
    } catch (err) {
      next(err);
    }
  },

  async getOne(req, res, next) {
    try {
      res.json(await enigmaService.getById(Number(req.params.id)));
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const created = await enigmaService.create(req.body);
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const updated = await enigmaService.update(Number(req.params.id), req.body);
      res.json(updated);
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      await enigmaService.remove(Number(req.params.id));
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },

  async check(req, res, next) {
    try {
      const { code, id_enigma, user_id } = req.query;
      const result = await enigmaService.checkCode(id_enigma, code, user_id);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
};