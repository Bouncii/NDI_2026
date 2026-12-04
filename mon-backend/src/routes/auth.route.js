import { Router } from 'express';
import { rateLimit } from '../../../shared/rateLimit.js';
import { userController } from '../controllers/user.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

const router = Router();

const limiteConnexion = rateLimit({
  windowMs: 15 * 60_000,
  max: 30,
  message: 'Trop de tentatives de connexion, réessayez dans quelques minutes.',
});

router.post('/register', limiteConnexion, userController.create); // alias de POST /users
router.post('/login', limiteConnexion, userController.login);
router.post('/logout', requireAuth, userController.logout);
router.get('/me', requireAuth, userController.me);

export default router;
