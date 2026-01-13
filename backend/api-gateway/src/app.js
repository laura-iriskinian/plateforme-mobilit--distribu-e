
// IMPORTS
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const config = require('./config/config');
const Logger = require('./utils/logger');
const { errorHandler } = require('./middleware/errorHandler');
const { globalLimiter } = require('./middleware/rateLimiter');

// Import des routes
const authRoutes = require('./routes/auth.routes');
const tripsRoutes = require('./routes/trips.routes');
const reservationsRoutes = require('./routes/reservations.routes');
const usersRoutes = require('./routes/users.routes');

// INITIALISATION EXPRESS
const app = express();

// MIDDLEWARES GLOBAUX

// Sécurité HTTP headers
app.use(helmet());

// CORS - Autoriser le frontend Angular
app.use(cors({
origin: ['http://localhost:4200', 'http://localhost:4201'],
credentials: true,
methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Parser le body JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging HTTP - seulement en développement
if (config.env === 'development') {
app.use(morgan('dev'));
}

// Rate limiting global
app.use(globalLimiter);

// Log de chaque requête
app.use((req, res, next) => {
Logger.info('Incoming request', {
    method: req.method,
    path: req.path,
    ip: req.ip,
    userAgent: req.get('user-agent')
});
next();
});

// HEALTH CHECK
app.get('/health', (req, res) => {
res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.env
});
});

// ROUTES
app.use('/api/auth', authRoutes);
app.use('/api/trips', tripsRoutes);
app.use('/api/reservations', reservationsRoutes);
app.use('/api/users', usersRoutes);

// Route par défaut (404)
app.use((req, res) => {
Logger.warn('Route non trouvée', { path: req.originalUrl });
res.status(404).json({
    error: 'NOT_FOUND',
    message: `La route ${req.originalUrl} n'existe pas`
});
});


// GESTION DES ERREURS 
app.use(errorHandler);

// DÉMARRAGE DU SERVEUR
const PORT = config.port;

app.listen(PORT, () => {
Logger.info('API Gateway started', {
    port: PORT,
    environment: config.env,
    nodeVersion: process.version
});

console.log(`
╔═════════════════════════════════════════════════════════╗
║                                                         ║
║        🚀 API Gateway Démarré                          ║
║                                                         ║
║        Port: ${PORT}                                    ║
║        Environnement: ${config.env}                     ║
║        Node: ${process.version}                         ║
║                                                         ║
║        Health check: http://localhost:${PORT}/health    ║
║                                                         ║
╚═════════════════════════════════════════════════════════╝
`);
});

// Gestion des erreurs non catchées
process.on('uncaughtException', (error) => {
Logger.error('Uncaught Exception', error);
process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
Logger.error('Unhandled Rejection', new Error(reason));
process.exit(1);
});

// Gestion du shutdown propre
process.on('SIGTERM', () => {
Logger.info('SIGTERM reçu, fermeture du serveur...');
process.exit(0);
});

process.on('SIGINT', () => {
Logger.info('SIGINT reçu, fermeture du serveur...');
process.exit(0);
});

module.exports = app;