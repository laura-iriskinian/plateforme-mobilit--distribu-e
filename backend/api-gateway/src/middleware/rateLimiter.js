const rateLimit = require('express-rate-limit');
const config = require('../config/config');
const Logger = require('../utils/logger');


const globalLimiter = rateLimit({
windowMs: config.security.rateLimitWindowMs, 
max: config.security.rateLimitMaxRequests, 
message: {
    error: 'RATE_LIMIT_EXCEEDED',
    message: 'Trop de requêtes, veuillez réessayer plus tard'
},
standardHeaders: true,
legacyHeaders: false,
handler: (req, res) => {
    Logger.warn('Rate limit dépassé', {
    ip: req.ip,
    path: req.path
    });
    
    res.status(429).json({
    error: 'RATE_LIMIT_EXCEEDED',
    message: 'Trop de requêtes, veuillez réessayer plus tard'
    });
}
});


const authLimiter = rateLimit({
windowMs: 15 * 60 * 1000, 
max: 5, 
message: {
    error: 'TOO_MANY_AUTH_ATTEMPTS',
    message: 'Trop de tentatives de connexion, veuillez réessayer dans 15 minutes'
},
skipSuccessfulRequests: true, 
handler: (req, res) => {
    Logger.warn('Rate limit auth dépassé', {
    ip: req.ip,
    path: req.path
    });
    
    res.status(429).json({
    error: 'TOO_MANY_AUTH_ATTEMPTS',
    message: 'Trop de tentatives de connexion, veuillez réessayer dans 15 minutes'
    });
}
});

module.exports = {
globalLimiter,
authLimiter
};