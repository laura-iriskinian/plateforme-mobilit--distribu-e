// Ce fichier définit comment une réservation est sauvegardée

const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  tripId: { type: String, required: true },     // ID du trajet
  userId: { type: String, required: true },     // ID de l'utilisateur
  places: { type: Number, required: true, min: 1 }, // nombre de places réservées
  status: { 
    type: String, 
    enum: ['pending', 'confirmed', 'canceled', 'expired'],
    default: 'pending'                          // commence toujours en attente
  },
  expiresAt: { type: Date },                    // bonus : date d'expiration
  createdAt: { type: Date, default: Date.now }  // date de création
});

module.exports = mongoose.model('Reservation', reservationSchema);