import { Router } from 'express';
import { pingDatabase } from '../config/db.js';
import userRoutes from './user.route.js';
import authRoutes from './auth.route.js';
import inventionRoutes from './invention.route.js';
import enigmaRoutes from './enigma.route.js';
import roomRoutes from './room.route.js';
import gamblingRoutes from './gambling.route.js';
import jeuRoutes from './jeu.route.js';
import { enigmaController } from '../controllers/enigma.controller.js';
import { roomController } from '../controllers/room.controller.js';
import { requireSelf } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/health', async (req, res, next) => {
  try {
    await pingDatabase();
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    next(err);
  }
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/inventions', inventionRoutes);
router.use('/enigmas', enigmaRoutes);
router.use('/room', roomRoutes);
router.use('/gambling', gamblingRoutes);
router.use('/jeu', jeuRoutes);
router.get('/check_enigma', enigmaController.check);
router.get('/check_rooms/:id', requireSelf('id'), roomController.getCheckedByUser);

// Route d'API inconnue : JSON plutôt que la page du captcha.
router.use((req, res) => {
  res.status(404).json({ error: `Route inconnue : ${req.method} ${req.originalUrl}` });
});

export default router;
