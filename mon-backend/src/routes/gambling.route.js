import { Router } from 'express';
import {
  MISE_PRESSE,
  MISE_ROUE,
  evaluateSlot,
  evaluateWheel,
  evaluateRoulette,
} from '../../../server/gameEngine.js';
import { gamblingRepository } from '../repositories/gambling.repository.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

// Salle des tirages (gambling.html) : les tirages sont faits ici, sur le solde du joueur connecté
// (users.sold), le même que celui de la boutique.
const router = Router();
router.use(requireAuth);

router.get('/state', async (req, res, next) => {
  try {
    res.json({
      money: await gamblingRepository.getSold(req.user.id),
      mise_presse: MISE_PRESSE,
      mise_roue: MISE_ROUE,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/games/slot', async (req, res, next) => {
  try {
    const r = await gamblingRepository.play(req.user.id, evaluateSlot);
    res.json({ indices: r.indices, win: r.win, statut: r.statut, money: r.money });
  } catch (err) {
    next(err);
  }
});

router.post('/games/wheel', async (req, res, next) => {
  try {
    const r = await gamblingRepository.play(req.user.id, evaluateWheel);
    res.json({ etapes: r.etapes, money: r.money });
  } catch (err) {
    next(err);
  }
});

router.post('/games/roulette', async (req, res, next) => {
  try {
    const pari = {
      mise: req.body?.mise,
      type: req.body?.type,
      valeur: req.body?.valeur,
    };
    const r = await gamblingRepository.play(req.user.id, (solde) => evaluateRoulette(solde, pari));
    res.json({ numero: r.numero, couleur: r.couleur, gain: r.gain, statut: r.statut, money: r.money });
  } catch (err) {
    next(err);
  }
});

export default router;
