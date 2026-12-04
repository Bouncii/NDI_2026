import { roomService } from '../services/room.service.js';

export const roomController = {
  async getOne(req, res, next) {
    try {
      const room = await roomService.getRoomDetails(Number(req.params.id));
      res.json(room);
    } catch (err) {
      next(err);
    }
  },

  async getCheckedByUser(req, res, next) {
    try {
      const rooms = await roomService.getCheckedRoomsByUser(Number(req.params.id));
      res.json(rooms);
    } catch (err) {
      next(err);
    }
  },

  async finish(req, res, next) {
    try {
      const result = await roomService.finishRoom(Number(req.params.id), req.body);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
};