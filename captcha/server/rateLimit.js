/** Limiteur en mémoire par IP (fenêtre fixe). Suffisant pour une démo mono-instance. */
import { ApiError } from './errors.js';

export function rateLimit({ windowMs = 60_000, max = 30 } = {}) {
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
      return next(new ApiError(429, 'RATE_LIMITED', "Trop de requêtes. L'inspecteur a besoin d'un café."));
    }
    next();
  };
}
