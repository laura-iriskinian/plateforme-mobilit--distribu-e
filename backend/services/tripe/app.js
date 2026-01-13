const express = require('express');
const tripsRoutes = require('./routes/trips.routes');
const errorMiddleware = require('./middlewares/error.middleware');

const app = express();

app.use(express.json());

// Routes API
app.use('/api/trips', tripsRoutes);

// Gestion centralisée des erreurs
app.use(errorMiddleware);

module.exports = app;
