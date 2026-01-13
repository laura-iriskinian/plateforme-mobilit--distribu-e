const express = require('express');
const controller = require('../controllers/trips.controller');
const adminMiddleware = require('../middlewares/admin.middleware');

const router = express.Router();

// Public routes
router.post('/', controller.createTrip);
router.get('/', controller.getTrips);
router.get('/:tripId', controller.getTripById);
router.put('/:tripId', controller.updateTrip);

// Inter-service
router.post('/:tripId/decrement', controller.decrementSeats);
router.post('/:tripId/increment', controller.incrementSeats);

// Admin only
router.delete('/:tripId', adminMiddleware, controller.cancelTrip);

module.exports = router;
