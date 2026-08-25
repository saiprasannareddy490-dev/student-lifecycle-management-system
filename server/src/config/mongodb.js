const mongoose = require('mongoose');
const tls = require('tls');

let isConnected = false;

const connectMongoDB = async () => {
  if (isConnected) return;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log('⚠️  MONGODB_URI not set — skipping MongoDB connection.');
    return;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
      tls: true,
      tlsInsecure: true,
    });
    isConnected = true;
    console.log('✅ Connected to MongoDB Atlas (studentlifecycle)');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message.substring(0, 100));
    console.log('⚠️  Falling back to in-memory mock store.');
  }
};

module.exports = { connectMongoDB, mongoose, isMongoConnected: () => isConnected };
