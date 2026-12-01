import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';

let dbConnected = false;

export async function ensureDatabaseConnected() {
  if (!dbConnected) {
    await connectDatabase();
    dbConnected = true;
  }
}

if (!process.env.VERCEL) {
  ensureDatabaseConnected()
    .then(() => {
      app.listen(env.port, () => {
        console.log(`[MovieTime-Backend] Express server running on http://localhost:${env.port}`);
      });
    })
    .catch((err) => {
      console.error('[MovieTime-Backend] Failed to start server:', err);
      process.exit(1);
    });
}

export default app;