import { Router } from 'express';
import { enigmaController } from '../controllers/enigma.controller.js';

const router = Router();

router.get('/', enigmaController.getAll);
router.get('/:id', enigmaController.getOne);
router.post('/', enigmaController.create);
router.put('/:id', enigmaController.update);
router.delete('/:id', enigmaController.remove);

export default router;