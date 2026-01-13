// Ce fichier lance le service Reservations

require('dotenv').config();                  // Charge les variables du .env
const express = require('express');
const mongoose = require('mongoose');
const cron = require('node-cron');           // Pour l'expiration automatique (bonus)

const app = express();
const port = process.env.PORT || 3003;

app.use(express.json());                     // Permet de lire les données JSON envoyées

// Connexion à MongoDB (obligatoire pour sauvegarder les réservations)
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Connecté à MongoDB'))
  .catch(err => console.log('Erreur MongoDB :', err));

// Les routes (endpoints) du service
const reservationRoutes = require('./routes/reservations');
app.use('/reservations', reservationRoutes);  // tout commence par /reservations

// Bonus : expiration automatique des "pending" toutes les 5 minutes
cron.schedule('*/5 * * * *', async () => {
  console.log('Vérification des réservations expirées...');
  const Reservation = require('./models/reservation');
  const maintenant = new Date();

  const expirees = await Reservation.find({ 
    status: 'pending', 
    expiresAt: { $lt: maintenant } 
  });

  for (const res of expirees) {
    res.status = 'expired';
    await res.save();
    // On libère les places chez Trips
    const axios = require('axios');
    try {
      const trip = (await axios.get(`${process.env.TRIPS_URL}/trips/${res.tripId}`)).data;
      await axios.patch(`${process.env.TRIPS_URL}/trips/${res.tripId}`, {
        availableSeats: trip.availableSeats + res.places
      });
    } catch (e) { console.log('Erreur libération places expirées'); }
  }
});

app.listen(port, () => {
  console.log(`Service Reservations tourne sur le port ${port}`);
});