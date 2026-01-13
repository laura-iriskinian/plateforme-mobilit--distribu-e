const Logger = require('../utils/logger');

/**
 * Middleware pour vérifier le rôle de l'utilisateur
 * @param {string[]} allowedRoles - Rôles autorisés (ex: ['gestionnaire'])
 * @returns {Function} Middleware Express
 */
function requireRole(...allowedRoles) {
return (req, res, next) => {
    // Vérifie que l'utilisateur est authentifié
    if (!req.user) {
    Logger.error('requireRole appelé sans authentification préalable');
    return res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'Authentification requise'
    });
    }
    
    // Vérifie le rôle
    if (!allowedRoles.includes(req.user.role)) {
    Logger.warn('Accès refusé - rôle insuffisant', {
        userId: req.user.userId,
        userRole: req.user.role,
        requiredRoles: allowedRoles,
        path: req.path
    });
    
    return res.status(403).json({
        error: 'FORBIDDEN',
        message: 'Vous n\'avez pas les droits nécessaires pour cette action'
    });
    }
    
    Logger.info('Autorisation accordée', {
    userId: req.user.userId,
    role: req.user.role,
    path: req.path
    });
    
    next();
};
}

module.exports = {
requireRole
};