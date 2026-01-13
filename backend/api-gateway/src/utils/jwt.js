const jwt = require('jsonwebtoken');
const config = require('../config/config');

/**
 * Génère un token JWT pour un utilisateur
 * @param {Object} user - Données utilisateur (userId, email, role)
 * @returns {string} Token JWT
 */
function generateToken(user) {
const payload = {
    userId: user.userId,
    email: user.email,
    role: user.role
};

return jwt.sign(payload, config.jwtSecret, {
    expiresIn: '24h'
});
}

/**
 * Vérifie et décode un token JWT
 * @param {string} token - Token à vérifier
 * @returns {Object} Payload décodé
 * @throws {Error} Si le token est invalide
 */
function verifyToken(token) {
try {
    return jwt.verify(token, config.jwtSecret);
} catch (error) {
    throw new Error('Token invalide ou expiré');
}
}

module.exports = {
generateToken,
verifyToken
};