import mongoose from 'mongoose';
import { env } from './env.js';

let isConnected = false;

export async function connectDatabase() {
  if (isConnected || mongoose.connection.readyState === 1) {
    isConnected = true;
    return mongoose.connection;
  }

  if (!env.mongoUri) {
    throw new Error('MongoDB connection URI (mongoUri / MONGODB_URI) is missing');
  }

  await mongoose.connect(env.mongoUri);
  isConnected = true;
  return mongoose.connection;
}

export async function ensureDatabaseConnected() {
  if (!isConnected && mongoose.connection.readyState !== 1) {
    await connectDatabase();
  }
}