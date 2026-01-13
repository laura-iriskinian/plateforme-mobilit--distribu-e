require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const User = require('./models/User');

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET;
const MONGODB_URI = process.env.MONGODB_URI;

// Middleware
app.use(cors());
app.use(express.json());

// Logger
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Connexion MongoDB
mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB connecté (Users Service)'))
  .catch(err => {
    console.error('❌ Erreur MongoDB:', err);
    process.exit(1);
  });

// ==================== ROUTES ====================

// POST /api/users/register - Inscription
app.post('/api/users/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName, role } = req.body;

    // Validation
    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ 
        error: 'Tous les champs sont requis',
        required: ['email', 'password', 'firstName', 'lastName']
      });
    }

    // Validation email basique
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Email invalide' });
    }

    // Validation mot de passe (minimum 6 caractères)
    if (password.length < 6) {
      return res.status(400).json({ 
        error: 'Le mot de passe doit contenir au moins 6 caractères' 
      });
    }

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ error: 'Cet email est déjà utilisé' });
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // Créer l'utilisateur
    const user = new User({
      email: email.toLowerCase(),
      password: hashedPassword,
      firstName,
      lastName,
      role: role || 'client'
    });

    await user.save();

    console.log(`✅ Nouvel utilisateur créé: ${user.email}`);

    res.status(201).json({
      message: 'Utilisateur créé avec succès',
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('❌ Erreur inscription:', error);
    res.status(500).json({ error: 'Erreur serveur lors de l\'inscription' });
  }
});

// POST /api/users/login - Connexion
app.post('/api/users/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ error: 'Email et mot de passe requis' });
    }

    // Trouver l'utilisateur
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }

    // Vérifier le mot de passe
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }

    // Générer le token JWT
    const token = jwt.sign(
      { 
        userId: user._id, 
        email: user.email, 
        role: user.role 
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    console.log(`✅ Connexion réussie: ${user.email}`);

    res.json({
      message: 'Connexion réussie',
      token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role
      }
    });
  } catch (error) {
    console.error('❌ Erreur connexion:', error);
    res.status(500).json({ error: 'Erreur serveur lors de la connexion' });
  }
});

// GET /api/users/profile - Profil de l'utilisateur connecté
app.get('/api/users/profile', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'];
    
    if (!userId) {
      return res.status(401).json({ error: 'Non authentifié' });
    }

    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    res.json({ user });
  } catch (error) {
    console.error('❌ Erreur profil:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /api/users/:id - Obtenir un utilisateur spécifique
app.get('/api/users/:id', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'];
    const userRole = req.headers['x-user-role'];
    const requestedId = req.params.id;

    // Vérifier que l'utilisateur demande ses propres infos ou est admin
    if (userId !== requestedId && userRole !== 'admin') {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    const user = await User.findById(requestedId).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    res.json({ user });
  } catch (error) {
    console.error('❌ Erreur récupération utilisateur:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// PUT /api/users/:id/role - Modifier le rôle (admin seulement)
app.put('/api/users/:id/role', async (req, res) => {
  try {
    const userRole = req.headers['x-user-role'];
    
    if (userRole !== 'admin') {
      return res.status(403).json({ 
        error: 'Seuls les administrateurs peuvent modifier les rôles' 
      });
    }

    const { role } = req.body;
    if (!['client', 'gestionnaire', 'admin'].includes(role)) {
      return res.status(400).json({ 
        error: 'Rôle invalide',
        allowedRoles: ['client', 'gestionnaire', 'admin']
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    console.log(`✅ Rôle mis à jour: ${user.email} -> ${role}`);

    res.json({ 
      message: 'Rôle mis à jour avec succès', 
      user 
    });
  } catch (error) {
    console.error('❌ Erreur mise à jour rôle:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /api/users - Liste des utilisateurs (admin seulement)
app.get('/api/users', async (req, res) => {
  try {
    const userRole = req.headers['x-user-role'];
    
    if (userRole !== 'admin' && userRole !== 'gestionnaire') {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    const users = await User.find().select('-password');
    res.json({ users, count: users.length });
  } catch (error) {
    console.error('❌ Erreur liste utilisateurs:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    service: 'Users Service',
    port: PORT,
    mongodb: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
  });
});

// Gestion des erreurs 404
app.use((req, res) => {
  res.status(404).json({ error: 'Route non trouvée' });
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`👤 Users Service démarré sur le port ${PORT}`);
  console.log(`📡 Endpoints disponibles:`);
  console.log(`   POST   http://localhost:${PORT}/api/users/register`);
  console.log(`   POST   http://localhost:${PORT}/api/users/login`);
  console.log(`   GET    http://localhost:${PORT}/api/users/profile`);
  console.log(`   GET    http://localhost:${PORT}/api/users/:id`);
  console.log(`   PUT    http://localhost:${PORT}/api/users/:id/role`);
  console.log(`   GET    http://localhost:${PORT}/api/users`);
  console.log(`   GET    http://localhost:${PORT}/health`);
});