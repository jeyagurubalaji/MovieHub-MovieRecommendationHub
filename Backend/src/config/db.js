import mongoose from 'mongoose';
import { env } from './env.js';

let isConnected = false;

export async function connectDatabase() {
  if (isConnected || mongoose.connection.readyState === 1) {
    isConnected = true;
    return mongoose.connection;
  }

  await mongoose.connect(env.mongodbUri);
  isConnected = true;
  return mongoose.connection;
}

export async function ensureDatabaseConnected() {
  if (!isConnected && mongoose.connection.readyState !== 1) {
    await connectDatabase();
  }
}