const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');
const { asyncHandler } = require('../middleware/errorHandler');
const ProxyService = require('../services/proxy');
const config = require('../config/config');
const Logger = require('../utils/logger');

// ============================================
// GET /api/users - Lister les utilisateurs (gestionnaire only)
// ============================================
router.get('/',
authenticateToken,
requireRole('gestionnaire'),
asyncHandler(async (req, res) => {
    Logger.info('Liste des utilisateurs', { 
    userId: req.user.userId,
    query: req.query
    });
    
    const result = await ProxyService.forwardRequest({
    serviceUrl: config.services.users,
    path: '/internal/users',
    method: 'GET',
    params: req.query, // role, page, limit
    user: req.user
    });
    
    res.status(result.status).json(result.data);
})
);

// ============================================
// GET /api/users/:userId - Détail d'un utilisateur (gestionnaire only)
// ============================================
router.get('/:userId',
authenticateToken,
requireRole('gestionnaire'),
asyncHandler(async (req, res) => {
    const { userId } = req.params;
    
    Logger.info('Détail utilisateur', { 
    requestedUserId: userId,
    requesterId: req.user.userId
    });
    
    const result = await ProxyService.forwardRequest({
    serviceUrl: config.services.users,
    path: `/internal/users/${userId}`,
    method: 'GET',
    user: req.user
    });
    
    res.status(result.status).json(result.data);
})
);

// ============================================
// PATCH /api/users/:userId/role - Modifier le rôle (gestionnaire only)
// ============================================
router.patch('/:userId/role',
authenticateToken,
requireRole('gestionnaire'),
asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const { role } = req.body;
    
    Logger.info('Modification de rôle utilisateur', { 
    targetUserId: userId,
    newRole: role,
    requesterId: req.user.userId
    });
    
    // Validation
    if (!role) {
    return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Le rôle est requis'
    });
    }
    
    if (!['client', 'gestionnaire'].includes(role)) {
    return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Le rôle doit être "client" ou "gestionnaire"'
    });
    }
    
    const result = await ProxyService.forwardRequest({
    serviceUrl: config.services.users,
    path: `/internal/users/${userId}/role`,
    method: 'PATCH',
    data: { role },
    user: req.user
    });
    
    res.status(result.status).json(result.data);
})
);

module.exports = router;