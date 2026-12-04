import { Router } from 'express';
import { pingDatabase } from '../config/db.js';
import userRoutes from './user.route.js';
import inventionRoutes from './invention.route.js';
import enigmaRoutes from './enigma.route.js';
import roomRoutes from './room.route.js';
import { enigmaController } from '../controllers/enigma.controller.js';
import { roomController } from '../controllers/room.controller.js';

const router = Router();

router.get('/health', async (req, res, next) => {
  try {
    await pingDatabase();
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    next(err);
  }
});

router.use('/users', userRoutes);
router.use('/inventions', inventionRoutes);
router.use('/enigmas', enigmaRoutes);
router.use('/room', roomRoutes);
router.get('/check_enigma', enigmaController.check);
router.get('/check_rooms/:id', roomController.getCheckedByUser);

export default router;