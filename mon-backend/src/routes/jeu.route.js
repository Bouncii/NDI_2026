import { Router } from 'express';
import { eventService } from '../services/event.service.js';
import { optionalAuth, requireSelf } from '../middlewares/auth.middleware.js';

// Suivi de partie du musée (js/suivi.js et js/services/wrapped.js).
const router = Router();

// POST { joueur, evenements: [...] } → toujours 200 si la requête est lisible (voir BACKEND.md).
router.post('/evenements', optionalAuth, async (req, res, next) => {
  try {
    res.json(await eventService.enregistrer(req.body, req.user));
  } catch (err) {
    next(err);
  }
});

router.get('/joueurs/:joueur/wrapped', requireSelf('joueur'), async (req, res, next) => {
  try {
    res.json(await eventService.wrapped(req.user.id));
  } catch (err) {
    next(err);
  }
});

export default router;
