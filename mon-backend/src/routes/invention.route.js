import { Router } from 'express';
import { inventionController } from '../controllers/invention.controller.js';

const router = Router();

router.get('/', inventionController.getAll);
router.get('/:id', inventionController.getOne);
router.post('/', inventionController.create);
router.put('/:id', inventionController.update);
router.delete('/:id', inventionController.remove);

export default router;