import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';

async function bootstrap() {
  await connectDatabase();
  app.listen(env.port, () => {
    console.log(`[MovieTime-Backend] Express server running on http://localhost:${env.port}`);
  });
}

bootstrap().catch((err) => {
  console.error('[MovieTime-Backend] Failed to start server:', err);
  process.exit(1);
});
