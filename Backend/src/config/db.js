import mongoose from 'mongoose';
import { env } from './env.js';

let cachedPromise = null;

export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!env.mongoUri) {
    throw new Error('MongoDB connection URI (mongoUri / MONGODB_URI) is missing');
  }

  if (!cachedPromise) {
    cachedPromise = mongoose
      .connect(env.mongoUri, {
        tls: true,
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
        socketTimeoutMS: 15000,
        maxPoolSize: 5,
      })
      .catch((err) => {
        cachedPromise = null;
        throw err;
      });
  }

  await cachedPromise;
  return mongoose.connection;
}

export async function ensureDatabaseConnected() {
  if (mongoose.connection.readyState !== 1) {
    await connectDatabase();
  }
}