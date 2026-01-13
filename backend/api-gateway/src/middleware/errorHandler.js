const Logger = require('../utils/logger');

function errorHandler(err, req, res, next) {
Logger.error('Erreur non gérée', err, {
    path: req.path,
    method: req.method,
    userId: req.user?.userId
});

// Erreurs connues avec format standardisé
if (err.status && err.error) {
    return res.status(err.status).json({
    error: err.error,
    message: err.message,
    details: err.details
    });
}

// Erreur inconnue - ne pas exposer les détails en production
const message = process.env.NODE_ENV === 'production'
    ? 'Une erreur interne s\'est produite'
    : err.message;

res.status(500).json({
    error: 'INTERNAL_ERROR',
    message
});
}


function asyncHandler(fn) {
return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};
}

module.exports = {
errorHandler,
asyncHandler
};