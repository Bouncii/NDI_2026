import { userService } from '../services/user.service.js';

export const userController = {
  async getAll(req, res, next) {
    try {
      res.json(await userService.listUsers());
    } catch (err) {
      next(err);
    }
  },

  async getOne(req, res, next) {
    try {
      res.json(await userService.getUser(Number(req.params.id)));
    } catch (err) {
      next(err);
    }
  },

  // Inscription : renvoie { user, token } (le jeton se passe ensuite en « Authorization: Bearer »).
  async create(req, res, next) {
    try {
      const session = await userService.createUser(req.body);
      res.status(201).json(session);
    } catch (err) {
      next(err);
    }
  },

  async login(req, res, next) {
    try {
      res.json(await userService.login(req.body));
    } catch (err) {
      next(err);
    }
  },

  async logout(req, res, next) {
    try {
      await userService.logout(req.token);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },

  async me(req, res) {
    res.json(req.user);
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
      const inventionId = req.body?.invention_id ?? req.body?.id_card;
      const result = await userService.buyInvention(Number(req.params.id), inventionId);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },

  async updateSold(req, res, next) {
    try {
      const updatedUser = await userService.adjustSold(Number(req.params.id), req.body?.amount);
      res.json(updatedUser);
    } catch (err) {
      next(err);
    }
  },
};
