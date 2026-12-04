import { Router } from 'express';
import { userController } from '../controllers/user.controller.js';

const router = Router();

router.get('/', userController.getAll);
router.post('/', userController.create);
router.get('/:id/cards', userController.getCards);
router.post('/:id/buy', userController.buyInvention);
router.patch('/:id/sold', userController.updateSold);

export default router;