/**
 * Limiteur en mémoire par IP (fenêtre fixe). Suffisant pour une démo mono-instance.
 * Chaque appel à rateLimit() crée un compteur indépendant : créez-en un par module
 * pour que les quotas ne se mélangent pas.
 */
import { HttpError } from './http.js';

export function rateLimit({ windowMs = 60_000, max = 30, message = 'Trop de requêtes, réessayez dans un instant.' } = {}) {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [ip, h] of hits) if (h.reset <= now) hits.delete(ip);
  }, windowMs).unref();

  return (req, res, next) => {
    const now = Date.now();
    const ip = req.ip ?? 'unknown';
    let h = hits.get(ip);
    if (!h || h.reset <= now) {
      h = { count: 0, reset: now + windowMs };
      hits.set(ip, h);
    }
    h.count++;
    if (h.count > max) {
      res.set('Retry-After', String(Math.ceil((h.reset - now) / 1000)));
      return next(new HttpError(429, 'RATE_LIMITED', message));
    }
    next();
  };
}
