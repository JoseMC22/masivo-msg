import 'dotenv/config';

/**
 * @masivo-msg/backend — Entry point.
 * Bootstraps the Express HTTP server with graceful shutdown.
 */
import { startServer } from './infrastructure/http/server';

startServer().catch((err) => {
  console.error('[Entry] Failed to start server:', err);
  process.exit(1);
});
