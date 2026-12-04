import { Router } from 'express';
import { roomController } from '../controllers/room.controller.js';

const router = Router();

router.get('/:id', roomController.getOne);

export default router;