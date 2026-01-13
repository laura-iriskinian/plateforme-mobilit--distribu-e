// Ce fichier contient toutes les actions possibles sur les réservations

const express = require('express');
const router = express.Router();
const Reservation = require('../models/reservation');
const axios = require('axios');
const TRIPS_URL = process.env.TRIPS_URL || 'http://localhost:3002';

// POST /reservations → créer une nouvelle réservation
router.post('/', async (req, res) => {
  const { tripId, userId, places } = req.body;

  // Vérifie que les données sont correctes
  if (!tripId || !userId || !places || places < 1) {
    return res.status(400).json({
      error: 'DONNEES_MANQUANTES',
      message: 'Il manque tripId, userId ou places'
    });
  }

  try {
    // Demande au service Trips combien de places il reste
    const tripResponse = await axios.get(`${TRIPS_URL}/trips/${tripId}`);
    const trip = tripResponse.data;

    if (trip.availableSeats < places) {
      return res.status(400).json({
        error: 'PAS_ASSEZ_PLACES',
        message: `Il reste seulement ${trip.availableSeats} place(s)`,
        details: { disponibles: trip.availableSeats, demandees: places }
      });
    }

    // Crée la réservation en "pending"
    const nouvelle = new Reservation({
      tripId,
      userId,
      places,
      expiresAt: new Date(Date.now() + process.env.EXPIRATION_HOURS * 3600000) // bonus
    });
    await nouvelle.save();

    // Enlève les places chez Trips (très important !)
    await axios.patch(`${TRIPS_URL}/trips/${tripId}`, {
      availableSeats: trip.availableSeats - places
    });

    res.status(201).json(nouvelle);  // renvoie la réservation créée
  } catch (err) {
    res.status(500).json({ error: 'ERREUR_SERVEUR', message: 'Problème création' });
  }
});

// PATCH /reservations/:id/cancel → annuler
router.patch('/:id/cancel', async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) return res.status(404).json({ error: 'INTROUVABLE', message: 'Réservation inconnue' });

    if (reservation.status === 'canceled' || reservation.status === 'expired') {
      return res.status(400).json({ error: 'DEJA_ANNULEE', message: 'Déjà annulée ou expirée' });
    }

    reservation.status = 'canceled';
    await reservation.save();

    // Libère les places chez Trips (obligatoire !)
    const trip = (await axios.get(`${TRIPS_URL}/trips/${reservation.tripId}`)).data;
    await axios.patch(`${TRIPS_URL}/trips/${reservation.tripId}`, {
      availableSeats: trip.availableSeats + reservation.places
    });

    res.json({ message: 'Réservation annulée', reservation });
  } catch (err) {
    res.status(500).json({ error: 'ERREUR_SERVEUR', message: 'Problème annulation' });
  }
});

// GET /reservations → liste toutes les réservations (pour tests ou espace user)
router.get('/', async (req, res) => {
  const toutes = await Reservation.find().sort({ createdAt: -1 });
  res.json(toutes);
});

module.exports = router;