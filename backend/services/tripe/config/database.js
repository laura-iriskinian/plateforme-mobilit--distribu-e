const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI); // ← juste ça suffit

    console.log(`MongoDB connecté: ${conn.connection.host}`);
    
    mongoose.connection.on('error', (err) => {
      console.error('Erreur MongoDB:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB déconnecté');
    });

    return conn;
  } catch (error) {
    console.error('❌ Failed to connect to MongoDB', error);
    process.exit(1);
  }
};

module.exports = connectDB;
