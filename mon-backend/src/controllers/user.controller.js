import { userService } from '../services/user.service.js';

export const userController = {
  async getAll(req, res, next) {
    try {
      const users = await userService.listUsers();
      res.json(users);
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const user = await userService.createUser(req.body);
      res.status(201).json(user);
    } catch (err) {
      next(err);
    }
  },

  async getCards(req, res, next) {
    try {
      const cards = await userService.getUserCards(Number(req.params.id));
      res.json(cards);
    } catch (err) {
      next(err);
    }
  },

  async buyInvention(req, res, next) {
    try {
      const inventionId = req.body.invention_id ?? req.body.id_card;
      const result = await userService.buyInvention(Number(req.params.id), inventionId);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },

  async updateSold(req, res, next) {
    try {
      const updatedUser = await userService.adjustSold(Number(req.params.id), req.body.amount);
      res.json(updatedUser);
    } catch (err) {
      next(err);
    }
  },
};