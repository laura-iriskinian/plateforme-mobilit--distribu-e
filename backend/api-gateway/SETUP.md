# Configuration du Gateway

## Installation
```bash
cd api-gateway
npm install
```

## Configuration

1. Copier le fichier d'exemple :
```bash
cp .env.example .env
```

2. Générer un JWT_SECRET :
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

3. Éditer `.env` et remplacer `JWT_SECRET` par la valeur générée

4. Vérifier les URLs des microservices dans `.env` :
```env
USERS_SERVICE_URL=http://localhost:3001
TRIPS_SERVICE_URL=http://localhost:3002
RESERVATIONS_SERVICE_URL=http://localhost:3003
```

## Démarrage
```bash
npm run dev
```

Le Gateway démarre sur `http://localhost:3000`.

## Vérification
```bash
curl http://localhost:3000/health
```

Résultat attendu :
```json
{
  "status": "ok",
  "timestamp": "2026-01-13T...",
  "uptime": 5.123,
  "environment": "development"
}
```