export function errorHandler(err, req, res, next) {
  const status = err.statusCode;
  if (status >= 500) {
    console.error(err);
  }
  res.status(status).json({
    error: status >= 500 ? 'Erreur interne du serveur' : err.message,
  });
}