export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON invalide.' });
  }

  const status = Number(err.statusCode || err.status) || 500;

  if (status >= 500) {
    console.error(err);
  }

  res.status(status).json({
    error: status >= 500 ? 'Erreur interne du serveur.' : err.message,
  });
}