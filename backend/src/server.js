import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';

async function startServer() {
  try {
    await connectDatabase();
    console.log('[DB] Connected to MongoDB');
  } catch (err) {
    console.error('[DB] Failed to connect to MongoDB:', err.message);
    process.exit(1);
  }

  const app = createApp();
  app.listen(env.port, () => {
    console.log(
      `[Server] BriefReady API running on http://localhost:${env.port} (AI configured: ${env.isAiConfigured})`
    );
  });
}

startServer();
