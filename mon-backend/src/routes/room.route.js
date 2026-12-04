import { Router } from 'express';
import { roomController } from '../controllers/room.controller.js';

const router = Router();

router.get('/:id', roomController.getOne);
router.post('/:id/finish', roomController.finish);

export default router;