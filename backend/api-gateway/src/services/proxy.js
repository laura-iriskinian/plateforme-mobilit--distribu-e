const axios = require('axios');
const Logger = require('../utils/logger');


class ProxyService {
/**
 * Envoie une requête à un microservice
 * @param {Object} options - Options de la requête
 * @param {string} options.serviceUrl - URL du microservice
 * @param {string} options.path - Chemin de l'endpoint
 * @param {string} options.method - Méthode HTTP
 * @param {Object} options.data - Corps de la requête
 * @param {Object} options.params - Query parameters
 * @param {Object} options.user - Données utilisateur (du token JWT)
 * @returns {Promise<Object>} Réponse du microservice
 */
static async forwardRequest({ serviceUrl, path, method, data, params, user }) {
    const url = `${serviceUrl}${path}`;
    
    Logger.info('Proxying request', {
    url,
    method,
    userId: user?.userId
    });
    
    try {
    const response = await axios({
        url,
        method,
        data,
        params,
        headers: {
        'Content-Type': 'application/json',
        // Passe les infos utilisateur au microservice
        'X-User-Id': user?.userId,
        'X-User-Email': user?.email,
        'X-User-Role': user?.role
        },
        timeout: 10000 
    });
    
    Logger.info('Request proxied successfully', {
        url,
        status: response.status
    });
    
    return {
        status: response.status,
        data: response.data
    };
    
    } catch (error) {
    Logger.error('Error proxying request', error, {
        url,
        method,
        userId: user?.userId
    });
    
    // Propage l'erreur du microservice
    if (error.response) {
        return {
        status: error.response.status,
        data: error.response.data
        };
    }
    
    // Erreur de connexion au microservice
    throw new Error('Service temporairement indisponible');
    }
}
}

module.exports = ProxyService;