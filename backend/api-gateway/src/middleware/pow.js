const crypto = require('crypto');
const config = require('../config/config');
const Logger = require('../utils/logger');

/**
 * Vérifie une preuve de travail (Proof of Work)
 * Le client doit calculer un hash qui commence par N zéros
 * Cela empêche les attaques par force brute automatisées
 */
function verifyProofOfWork(req, res, next) {
// PoW seulement pour les routes sensibles (login, register)
// Et seulement en production
if (config.env !== 'production') {
    return next();
}

const { powNonce, powTimestamp } = req.headers;

if (!powNonce || !powTimestamp) {
    return res.status(400).json({
    error: 'POW_REQUIRED',
    message: 'Preuve de travail requise',
    powDifficulty: config.security.powDifficulty
    });
}

// Vérifie que le timestamp n'est pas trop ancien (max 5 minutes)
const now = Date.now();
const timestamp = parseInt(powTimestamp);
if (now - timestamp > 300000) {
    return res.status(400).json({
    error: 'POW_EXPIRED',
    message: 'Preuve de travail expirée'
    });
}

// Calcule le hash avec le nonce fourni
const data = `${powTimestamp}${req.body ? JSON.stringify(req.body) : ''}${powNonce}`;
const hash = crypto.createHash('sha256').update(data).digest('hex');

// Vérifie que le hash commence par N zéros
const prefix = '0'.repeat(config.security.powDifficulty);
if (!hash.startsWith(prefix)) {
    Logger.warn('PoW invalide', {
    expectedPrefix: prefix,
    receivedHash: hash.substring(0, 10)
    });
    
    return res.status(400).json({
    error: 'INVALID_POW',
    message: 'Preuve de travail invalide'
    });
}

Logger.info('PoW valide', { 
    hash: hash.substring(0, 10),
    difficulty: config.security.powDifficulty 
});

next();
}

module.exports = {
verifyProofOfWork
};