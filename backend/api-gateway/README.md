# API Gateway - Plateforme de mobilité

**Auteur** : Laura  
**Rôle** : Développement de l'API Gateway  
**Technologies** : Node.js, Express, JWT  

---

## Mon rôle dans le projet

J'ai développé l'**API Gateway**, point d'entrée unique de la plateforme entre le frontend Angular et les 3 microservices (Users, Trips, Reservations).
```
Frontend Angular
      ↓
  API GATEWAY (MOI)
      ↓
 ┌────┴────┬────────┐
 ↓         ↓        ↓
Users   Trips   Reservations
```

---

## Responsabilités du Gateway

### 1. Authentification JWT
- Génère les tokens lors du login
- Vérifie les tokens sur chaque requête protégée
- Extrait userId, email, role du token

### 2. Autorisation par rôles
- Vérifie que l'utilisateur a le rôle requis (client/gestionnaire)
- Exemple : seuls les gestionnaires peuvent créer des trajets

### 3. Routage intelligent
- Le frontend appelle uniquement `http://localhost:3000/api`
- Le Gateway redirige vers le bon microservice
- Ajoute les headers `X-User-Id`, `X-User-Role` pour les microservices

### 4. Sécurité
- **Rate limiting** : 100 req/15min (global), 5 tentatives/15min (login)
- **CORS** : autorise uniquement le frontend
- **Helmet** : headers de sécurité HTTP
- **Proof of Work** : anti-bots (production)

### 5. Normalisation des erreurs
Format uniforme :
```json
{
  "error": "CODE_ERREUR",
  "message": "Message en français"
}
```

### 6. Logging centralisé
Journalise toutes les requêtes (timestamp, méthode, user, IP, résultat).


---

## Structure du code
```
api-gateway/
├── src/
│   ├── config/
│   │   └── config.js              # Variables d'environnement
│   ├── middleware/
│   │   ├── auth.js                # Vérification JWT
│   │   ├── roles.js               # Vérification rôles
│   │   ├── rateLimiter.js         # Rate limiting
│   │   └── errorHandler.js        # Gestion erreurs
│   ├── routes/
│   │   ├── auth.routes.js         # Login, register
│   │   ├── trips.routes.js        # Proxy → Trips Service
│   │   ├── reservations.routes.js # Proxy → Reservations Service
│   │   └── users.routes.js        # Proxy → Users Service
│   ├── services/
│   │   └── proxy.js               # Proxying HTTP
│   ├── utils/
│   │   ├── jwt.js                 # Génération/vérification JWT
│   │   └── logger.js              # Logger
│   └── app.js                     # Point d'entrée
├── .env
└── package.json
```

**Dépendances** : `express`, `jsonwebtoken`, `axios`, `cors`, `helmet`, `express-rate-limit`

---

## Implémentation clé

### Authentification JWT

**Login (génère le token) :**
```javascript
router.post('/login', async (req, res) => {
  // 1. Appelle Users Service pour valider email/password
  const user = await axios.post(`${USERS_SERVICE}/internal/users/validate`, req.body);
  
  // 2. Génère le JWT (RESPONSABILITÉ DU GATEWAY)
  const token = jwt.sign(
    { userId: user.userId, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
  
  // 3. Retourne token + user
  res.json({ token, user });
});
```

**Vérification sur requêtes protégées :**
```javascript
function authenticateToken(req, res, next) {
  const token = req.headers['authorization']?.split(' ')[1];
  
  if (!token) return res.status(401).json({ error: 'UNAUTHORIZED' });
  
  try {
    req.user = jwt.verify(token, JWT_SECRET); // { userId, email, role }
    next();
  } catch {
    return res.status(401).json({ error: 'UNAUTHORIZED' });
  }
}
```

### Service de Proxy
```javascript
class ProxyService {
  static async forwardRequest({ serviceUrl, path, method, data, user }) {
    const response = await axios({
      url: `${serviceUrl}${path}`,
      method,
      data,
      headers: {
        'X-User-Id': user?.userId,
        'X-User-Role': user?.role
      }
    });
    return { status: response.status, data: response.data };
  }
}
```

**Exemple d'utilisation :**
```javascript
// Proxifier vers Trips Service
router.get('/trips', async (req, res) => {
  const result = await ProxyService.forwardRequest({
    serviceUrl: 'http://localhost:3002',
    path: '/internal/trips',
    method: 'GET',
    user: req.user
  });
  res.status(result.status).json(result.data);
});
```

---

## Routes principales

| Méthode | Route | Auth | Rôle | Action |
|---------|-------|------|------|--------|
| POST | `/api/auth/register` | Non | - | Créer compte |
| POST | `/api/auth/login` | Non | - | Connexion (retourne JWT) |
| GET | `/api/auth/me` | Oui | - | Infos utilisateur |
| GET | `/api/trips` | Opt | - | Chercher trajets |
| POST | `/api/trips` | Oui | Gestionnaire | Créer trajet |
| POST | `/api/reservations` | Oui | - | Créer réservation |
| GET | `/api/reservations` | Oui | - | Mes réservations |

---

## Sécurité

| Menace | Protection |
|--------|-----------|
| Force brute login | Rate limit : 5/15min |
| DDoS | Rate limit global : 100/15min |
| XSS, clickjacking | Helmet (headers HTTP) |
| CSRF | CORS (seul frontend autorisé) |
| Tokens volés | Expiration 24h |

---

## Démarrage
```bash
# Installation
cd api-gateway
npm install

# Configuration (.env)
PORT=3000
JWT_SECRET=votre_secret
USERS_SERVICE_URL=http://localhost:3001
TRIPS_SERVICE_URL=http://localhost:3002
RESERVATIONS_SERVICE_URL=http://localhost:3003

# Lancer
npm run dev
```

**Test** : `curl http://localhost:3000/health`

---

## Limites et améliorations

**Limites :**
- Rate limiting en mémoire (pas scalable multi-instances)
- Pas de révocation de tokens
- Pas de cache

**Améliorations futures :**
- Redis pour rate limiting + cache + blacklist tokens
- Refresh tokens (token 15min + refresh 7j)
- Health checks des microservices + circuit breaker
- Métriques (Prometheus) + documentation (Swagger)

---

## Conclusion

**Réalisations :**
✅ Point d'entrée unique de la plateforme  
✅ Authentification JWT complète  
✅ Autorisation par rôles  
✅ Routage vers microservices  
✅ Sécurité (rate limiting, CORS, Helmet)  
✅ Normalisation des erreurs  
✅ Logging centralisé  

**Apprentissages :**
- Architecture microservices (séparation des responsabilités)
- Sécurité web (JWT, rate limiting, CORS)
- Middlewares Express et gestion d'erreurs async

**Impact :**  
Le Gateway permet au frontend et aux microservices de travailler indépendamment. Changements de microservices transparents pour le frontend.

**Temps** : ~10h | **Code** : ~1200 lignes