import { sessionRepository } from '../repositories/session.repository.js';
import { hashToken } from '../utils/password.js';
import { httpError } from '../utils/httpError.js';

function lireJeton(req) {
  const entete = req.get('authorization') || '';
  const [type, jeton] = entete.split(' ');
  return type?.toLowerCase() === 'bearer' && jeton ? jeton.trim() : null;
}

async function chargerUtilisateur(req) {
  const jeton = lireJeton(req);
  if (!jeton) return null;
  return sessionRepository.findUserByTokenHash(hashToken(jeton));
}

// Connexion obligatoire : req.user = l'utilisateur de la session (« Authorization: Bearer <jeton> »).
export async function requireAuth(req, res, next) {
  try {
    const user = await chargerUtilisateur(req);
    if (!user) return next(httpError(401, 'Connexion requise.'));
    req.user = user;
    req.token = lireJeton(req);
    next();
  } catch (err) {
    next(err);
  }
}

// Connexion facultative : req.user vaut null sans jeton valide.
export async function optionalAuth(req, res, next) {
  try {
    req.user = await chargerUtilisateur(req);
    next();
  } catch (err) {
    next(err);
  }
}

// La route ne concerne que l'utilisateur connecté : /users/:id → id doit être le sien.
export function requireSelf(param = 'id') {
  return [
    requireAuth,
    (req, res, next) => {
      if (Number(req.params[param]) !== Number(req.user.id)) {
        return next(httpError(403, 'Accès refusé : ce compte n’est pas le vôtre.'));
      }
      next();
    },
  ];
}
