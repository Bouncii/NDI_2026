import { Router } from 'express';
import { pingDbTest } from '../config/db.js';
import userRoutes from './user.route.js';
import inventionRoutes from './invention.route.js';
import enigmaRoutes from './enigma.route.js';

const router = Router();

router.get('/health', async (req, res, next) => {
  try {
    await pingDbTest();
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    next(err);
  }
});

router.use('/users', userRoutes);
router.use('/inventions', inventionRoutes);
router.use('/enigmas', enigmaRoutes);

export default router;