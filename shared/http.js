/**
 * Utilitaires HTTP communs (compatibles Express 4 et 5, sans dépendance).
 * Format d'erreur unique pour toutes les API du projet : { error: { code, message } }
 */

/** Erreur HTTP applicative. Toute erreur ayant `status` + `code` est traitée pareil (ex. GeminiError). */
export class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
  }
}

/** Transmet les erreurs des handlers async à `next` (indispensable en Express 4, inoffensif en Express 5). */
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/** 404 JSON pour les routes inconnues d'un routeur d'API. */
export const notFoundJson = () => (req, res, next) =>
  next(new HttpError(404, 'NOT_FOUND', `Route inconnue : ${req.method} ${req.originalUrl}`));

/** Gestionnaire d'erreurs qui répond toujours { error: { code, message } }. */
export const jsonErrorHandler = () => (err, req, res, next) => {
  if (res.headersSent) return next(err);
  let status = 500;
  let code = 'INTERNAL';
  let message = 'Erreur interne.';
  if (Number.isInteger(err?.status) && typeof err?.code === 'string') {
    ({ status, code, message } = err);
  } else if (err?.type === 'entity.parse.failed') {
    status = 400; code = 'BAD_REQUEST'; message = 'JSON invalide.';
  } else if (err?.type === 'entity.too.large') {
    status = 413; code = 'BAD_REQUEST'; message = 'Requête trop volumineuse.';
  }
  if (status >= 500) console.error(`[${code}] ${req.method} ${req.originalUrl} :`, err?.message);
  res.status(status).json({ error: { code, message } });
};
