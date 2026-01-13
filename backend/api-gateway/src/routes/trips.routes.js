const express = require('express');
const router = express.Router();
const { authenticateToken, optionalAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const { asyncHandler } = require('../middleware/errorHandler');
const ProxyService = require('../services/proxy');
const config = require('../config/config');
const Logger = require('../utils/logger');

// ============================================
// GET /api/trips - Rechercher des trajets (public)
// ============================================
router.get('/', optionalAuth, asyncHandler(async (req, res) => {
Logger.info('Recherche de trajets', { 
    query: req.query,
    authenticated: !!req.user
});

const result = await ProxyService.forwardRequest({
    serviceUrl: config.services.trips,
    path: '/internal/trips',
    method: 'GET',
    params: req.query, // origin, destination, date, minSeats, page, limit
    user: req.user
});

res.status(result.status).json(result.data);
}));

// ============================================
// GET /api/trips/:tripId - Détail d'un trajet (public)
// ============================================
router.get('/:tripId', optionalAuth, asyncHandler(async (req, res) => {
const { tripId } = req.params;

Logger.info('Récupération détail trajet', { 
    tripId,
    authenticated: !!req.user
});

const result = await ProxyService.forwardRequest({
    serviceUrl: config.services.trips,
    path: `/internal/trips/${tripId}`,
    method: 'GET',
    user: req.user
});

res.status(result.status).json(result.data);
}));

// ============================================
// POST /api/trips - Créer un trajet (gestionnaire only)
// ============================================
router.post('/', 
authenticateToken, 
requireRole('gestionnaire'),
asyncHandler(async (req, res) => {
    Logger.info('Création de trajet', { 
    userId: req.user.userId,
    origin: req.body.origin,
    destination: req.body.destination
    });
    
    // Validation de base
    const { origin, destination, departureTime, arrivalTime, totalSeats, price } = req.body;
    
    if (!origin || !destination || !departureTime || !arrivalTime || !totalSeats || price === undefined) {
    return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Tous les champs requis doivent être fournis'
    });
    }
    
    if (totalSeats <= 0) {
    return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Le nombre de places doit être supérieur à 0'
    });
    }
    
    if (price < 0) {
    return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Le prix ne peut pas être négatif'
    });
    }
    
    const result = await ProxyService.forwardRequest({
    serviceUrl: config.services.trips,
    path: '/internal/trips',
    method: 'POST',
    data: req.body,
    user: req.user
    });
    
    res.status(result.status).json(result.data);
})
);

// ============================================
// PUT /api/trips/:tripId - Modifier un trajet (gestionnaire only)
// ============================================
router.put('/:tripId',
authenticateToken,
requireRole('gestionnaire'),
asyncHandler(async (req, res) => {
    const { tripId } = req.params;
    
    Logger.info('Modification de trajet', { 
    tripId,
    userId: req.user.userId
    });
    
    const result = await ProxyService.forwardRequest({
    serviceUrl: config.services.trips,
    path: `/internal/trips/${tripId}`,
    method: 'PUT',
    data: req.body,
    user: req.user
    });
    
    res.status(result.status).json(result.data);
})
);

// ============================================
// DELETE /api/trips/:tripId - Supprimer un trajet (gestionnaire only)
// ============================================
router.delete('/:tripId',
authenticateToken,
requireRole('gestionnaire'),
asyncHandler(async (req, res) => {
    const { tripId } = req.params;
    
    Logger.info('Suppression de trajet', { 
    tripId,
    userId: req.user.userId
    });
    
    const result = await ProxyService.forwardRequest({
    serviceUrl: config.services.trips,
    path: `/internal/trips/${tripId}`,
    method: 'DELETE',
    user: req.user
    });
    
    res.status(result.status).json(result.data);
})
);

module.exports = router;