const { verifyToken } = require('../utils/jwt');
const Logger = require('../utils/logger');

/**
 * Middleware pour vérifier le token JWT
 * Extrait le token du header Authorization
 * Vérifie sa validité
 * Ajoute les données utilisateur à req.user
 */
function authenticateToken(req, res, next) {
const authHeader = req.headers['authorization'];
const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer TOKEN"

if (!token) {
    Logger.warn('Tentative d\'accès sans token', { 
    path: req.path,
    ip: req.ip 
    });
    
    return res.status(401).json({
    error: 'UNAUTHORIZED',
    message: 'Token d\'authentification requis'
    });
}

try {
    const decoded = verifyToken(token);
    req.user = decoded; // Ajoute userId, email, role à la requête
    
    Logger.info('Utilisateur authentifié', {
    userId: decoded.userId,
    path: req.path
    });
    
    next();
} catch (error) {
    Logger.warn('Token invalide', { 
    error: error.message,
    path: req.path 
    });
    
    return res.status(401).json({
    error: 'UNAUTHORIZED',
    message: 'Token invalide ou expiré'
    });
}
}

/**
 * Middleware optionnel : authentification si token présent
 * Utile pour les routes publiques qui peuvent bénéficier d'un contexte utilisateur
 */
function optionalAuth(req, res, next) {
const authHeader = req.headers['authorization'];
const token = authHeader && authHeader.split(' ')[1];

if (token) {
    try {
    const decoded = verifyToken(token);
    req.user = decoded;
    } catch (error) {
    // On ignore l'erreur pour l'authentification optionnelle
    Logger.info('Token optionnel invalide ignoré', { path: req.path });
    }
}

next();
}

module.exports = {
authenticateToken,
optionalAuth
};