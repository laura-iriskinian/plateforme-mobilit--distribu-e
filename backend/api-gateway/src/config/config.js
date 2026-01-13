require('dotenv').config();

module.exports = {
port: process.env.PORT || 3000,
env: process.env.NODE_ENV || 'development',
jwtSecret: process.env.JWT_SECRET,

services: {
    users: process.env.USERS_SERVICE_URL,
    trips: process.env.TRIPS_SERVICE_URL,
    reservations: process.env.RESERVATIONS_SERVICE_URL
},

security: {
    rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS),
    rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS),
    powDifficulty: parseInt(process.env.POW_DIFFICULTY)
}
};