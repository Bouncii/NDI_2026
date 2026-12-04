import { roomService } from '../services/room.service.js';

export const roomController = {
  async getOne(req, res, next) {
    try {
      res.json(await roomService.getRoomDetails(Number(req.params.id)));
    } catch (err) {
      next(err);
    }
  },

  async getCheckedByUser(req, res, next) {
    try {
      res.json(await roomService.getCheckedRoomsByUser(Number(req.params.id)));
    } catch (err) {
      next(err);
    }
  },

  async finish(req, res, next) {
    try {
      res.json(await roomService.finishRoom(Number(req.params.id), req.body, req.user));
    } catch (err) {
      next(err);
    }
  },
};