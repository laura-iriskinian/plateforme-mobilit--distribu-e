const AppError = require('../errors/AppError');

module.exports = (req, res, next) => {
  if (!req.headers['x-admin'] || req.headers['x-admin'] !== 'true') {
    throw new AppError({
      status: 403,
      error: 'FORBIDDEN',
      message: 'Accès réservé aux administrateurs'
    });
  }
  next();
};
