const express = require('express');
const router = express.Router();
const axios = require('axios');
const { authLimiter } = require('../middleware/rateLimiter');
const { authenticateToken } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const { generateToken } = require('../utils/jwt');
const config = require('../config/config');
const Logger = require('../utils/logger');

// ============================================
// POST /api/auth/register - Créer un compte
// ============================================
router.post('/register', authLimiter, asyncHandler(async (req, res) => {
const { email, password, firstName, lastName, phone } = req.body;

// Validation des données
if (!email || !password || !firstName || !lastName) {
    Logger.warn('Tentative de register avec données manquantes', { email });
    return res.status(400).json({
    error: 'VALIDATION_ERROR',
    message: 'Email, mot de passe, prénom et nom sont requis'
    });
}

// Validation format email
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
if (!emailRegex.test(email)) {
    return res.status(400).json({
    error: 'VALIDATION_ERROR',
    message: 'Format d\'email invalide'
    });
}

// Validation mot de passe
if (password.length < 8) {
    return res.status(400).json({
    error: 'VALIDATION_ERROR',
    message: 'Le mot de passe doit contenir au moins 8 caractères'
    });
}

try {
    Logger.info('Tentative de création de compte', { email });
    
    // Appel au service Users pour créer l'utilisateur
    const response = await axios.post(
    `${config.services.users}/internal/users`,
    {
        email,
        password,
        firstName,
        lastName,
        phone,
        role: 'client' // Par défaut, tout nouveau compte est "client"
    },
    {
        timeout: 5000
    }
    );
    
    const user = response.data;
    
    Logger.info('Compte créé avec succès', { 
    userId: user.userId, 
    email: user.email 
    });
    
    // Le Gateway ne retourne PAS le token automatiquement après register
    // L'utilisateur doit se connecter explicitement
    res.status(201).json({
    userId: user.userId,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    createdAt: user.createdAt
    });
    
} catch (error) {
    Logger.error('Erreur lors de la création de compte', error, { email });
    
    // Gestion des erreurs du microservice
    if (error.response) {
    return res.status(error.response.status).json(error.response.data);
    }
    
    // Erreur de connexion au microservice
    res.status(503).json({
    error: 'SERVICE_UNAVAILABLE',
    message: 'Le service d\'inscription est temporairement indisponible'
    });
}
}));

// ============================================
// POST /api/auth/login - Se connecter
// ============================================
router.post('/login', authLimiter, asyncHandler(async (req, res) => {
const { email, password } = req.body;

// Validation des données
if (!email || !password) {
    Logger.warn('Tentative de login avec données manquantes');
    return res.status(400).json({
    error: 'VALIDATION_ERROR',
    message: 'Email et mot de passe requis'
    });
}

try {
    Logger.info('Tentative de connexion', { email });
    
    // Appel au service Users pour valider les credentials
    const response = await axios.post(
    `${config.services.users}/internal/users/validate`,
    {
        email,
        password
    },
    {
        timeout: 5000
    }
    );
    
    const user = response.data;
    
    // IMPORTANT : C'est ici que le Gateway génère le token JWT
    const token = generateToken({
    userId: user.userId,
    email: user.email,
    role: user.role
    });
    
    Logger.info('Connexion réussie', { 
    userId: user.userId, 
    email: user.email 
    });
    
    res.status(200).json({
    token,
    user: {
        userId: user.userId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role
    }
    });
    
} catch (error) {
    Logger.warn('Échec de connexion', { email, error: error.message });
    
    // Gestion des erreurs du microservice
    if (error.response) {
    // Le service Users retourne 401 pour credentials invalides
    if (error.response.status === 401) {
        return res.status(401).json({
        error: 'INVALID_CREDENTIALS',
        message: 'Email ou mot de passe incorrect'
        });
    }
    return res.status(error.response.status).json(error.response.data);
    }
    
    // Erreur de connexion au microservice
    res.status(503).json({
    error: 'SERVICE_UNAVAILABLE',
    message: 'Le service de connexion est temporairement indisponible'
    });
}
}));

// ============================================
// GET /api/auth/me - Récupérer ses infos
// ============================================
router.get('/me', authenticateToken, asyncHandler(async (req, res) => {
try {
    Logger.info('Récupération des infos utilisateur', { 
    userId: req.user.userId 
    });
    
    // Appel au service Users pour récupérer les infos complètes
    const response = await axios.get(
    `${config.services.users}/internal/users/${req.user.userId}`,
    {
        headers: {
        'X-User-Id': req.user.userId,
        'X-User-Email': req.user.email,
        'X-User-Role': req.user.role
        },
        timeout: 5000
    }
    );
    
    res.status(200).json(response.data);
    
} catch (error) {
    Logger.error('Erreur lors de la récupération des infos utilisateur', error, {
    userId: req.user.userId
    });
    
    if (error.response) {
    return res.status(error.response.status).json(error.response.data);
    }
    
    res.status(503).json({
    error: 'SERVICE_UNAVAILABLE',
    message: 'Le service utilisateur est temporairement indisponible'
    });
}
}));

module.exports = router;