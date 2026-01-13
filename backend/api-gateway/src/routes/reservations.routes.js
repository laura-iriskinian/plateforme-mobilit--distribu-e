const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const { asyncHandler } = require('../middleware/errorHandler');
const ProxyService = require('../services/proxy');
const config = require('../config/config');
const Logger = require('../utils/logger');

// ============================================
// POST /api/reservations - Créer une réservation
// ============================================
router.post('/', authenticateToken, asyncHandler(async (req, res) => {
Logger.info('Création de réservation', { 
    userId: req.user.userId,
    tripId: req.body.tripId,
    numberOfSeats: req.body.numberOfSeats
});

// Validation de base
const { tripId, numberOfSeats } = req.body;

if (!tripId || !numberOfSeats) {
    return res.status(400).json({
    error: 'VALIDATION_ERROR',
    message: 'tripId et numberOfSeats sont requis'
    });
}

if (numberOfSeats <= 0) {
    return res.status(400).json({
    error: 'VALIDATION_ERROR',
    message: 'Le nombre de places doit être supérieur à 0'
    });
}

const result = await ProxyService.forwardRequest({
    serviceUrl: config.services.reservations,
    path: '/internal/reservations',
    method: 'POST',
    data: req.body,
    user: req.user
});

res.status(result.status).json(result.data);
}));

// ============================================
// GET /api/reservations - Mes réservations
// ============================================
router.get('/', authenticateToken, asyncHandler(async (req, res) => {
Logger.info('Récupération des réservations', { 
    userId: req.user.userId,
    query: req.query
});

const result = await ProxyService.forwardRequest({
    serviceUrl: config.services.reservations,
    path: '/internal/reservations',
    method: 'GET',
    params: req.query, // status, page, limit
    user: req.user
});

res.status(result.status).json(result.data);
}));

// ============================================
// GET /api/reservations/:reservationId - Détail d'une réservation
// ============================================
router.get('/:reservationId', authenticateToken, asyncHandler(async (req, res) => {
const { reservationId } = req.params;

Logger.info('Récupération détail réservation', { 
    reservationId,
    userId: req.user.userId
});

const result = await ProxyService.forwardRequest({
    serviceUrl: config.services.reservations,
    path: `/internal/reservations/${reservationId}`,
    method: 'GET',
    user: req.user
});

res.status(result.status).json(result.data);
}));

// ============================================
// PATCH /api/reservations/:reservationId/confirm - Confirmer une réservation
// ============================================
router.patch('/:reservationId/confirm', authenticateToken, asyncHandler(async (req, res) => {
const { reservationId } = req.params;

Logger.info('Confirmation de réservation', { 
    reservationId,
    userId: req.user.userId
});

const result = await ProxyService.forwardRequest({
    serviceUrl: config.services.reservations,
    path: `/internal/reservations/${reservationId}/confirm`,
    method: 'PATCH',
    user: req.user
});

res.status(result.status).json(result.data);
}));

// ============================================
// DELETE /api/reservations/:reservationId - Annuler une réservation
// ============================================
router.delete('/:reservationId', authenticateToken, asyncHandler(async (req, res) => {
const { reservationId } = req.params;

Logger.info('Annulation de réservation', { 
    reservationId,
    userId: req.user.userId
});

const result = await ProxyService.forwardRequest({
    serviceUrl: config.services.reservations,
    path: `/internal/reservations/${reservationId}`,
    method: 'DELETE',
    user: req.user
});

res.status(result.status).json(result.data);
}));

// ============================================
// GET /api/trips/:tripId/reservations - Réservations d'un trajet (gestionnaire)
// ============================================
router.get('/trips/:tripId/reservations',
authenticateToken,
requireRole('gestionnaire'),
asyncHandler(async (req, res) => {
    const { tripId } = req.params;
    
    Logger.info('Récupération des réservations d\'un trajet', { 
    tripId,
    userId: req.user.userId
    });
    
    const result = await ProxyService.forwardRequest({
    serviceUrl: config.services.reservations,
    path: `/internal/trips/${tripId}/reservations`,
    method: 'GET',
    params: req.query, // status
    user: req.user
    });
    
    res.status(result.status).json(result.data);
})
);

module.exports = router;