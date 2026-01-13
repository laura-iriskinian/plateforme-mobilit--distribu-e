require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const app = express();
const PORT = process.env.PORT || 3002;
const MONGODB_URI = process.env.MONGODB_URI;

// Connexion MongoDB
mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB connecté (TRIPS Service)'))
  .catch(err => {
    console.error('❌ Erreur MongoDB:', err);
    process.exit(1);
  });