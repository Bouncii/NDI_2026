import { Router } from 'express';
import { roomController } from '../controllers/room.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/:id', roomController.getOne);
// Terminer une salle crédite le joueur connecté : body { code } ou, salle 05, { annees: [...] }.
router.post('/:id/finish', requireAuth, roomController.finish);

export default router;
