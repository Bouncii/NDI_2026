import { Router } from 'express';
import { rateLimit } from '../../../shared/rateLimit.js';
import { userController } from '../controllers/user.controller.js';
import { requireSelf } from '../middlewares/auth.middleware.js';

const router = Router();

const limiteInscription = rateLimit({
  windowMs: 15 * 60_000,
  max: 20,
  message: 'Trop d’inscriptions depuis cette adresse, réessayez plus tard.',
});

router.get('/', userController.getAll);
router.post('/', limiteInscription, userController.create); // inscription → { user, token }

// Routes d'un joueur : réservées au joueur connecté lui-même.
router.get('/:id', requireSelf('id'), userController.getOne);
router.get('/:id/cards', requireSelf('id'), userController.getCards);
router.post('/:id/buy', requireSelf('id'), userController.buyInvention);
router.patch('/:id/sold', requireSelf('id'), userController.updateSold);

export default router;
