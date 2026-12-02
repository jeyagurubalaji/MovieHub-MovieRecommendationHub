import app from '../src/app.js';
import { ensureDatabaseConnected } from '../src/config/db.js';

export default async function handler(req, res) {
  await ensureDatabaseConnected();
  return app(req, res);
}