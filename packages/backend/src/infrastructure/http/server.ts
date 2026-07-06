import { buildApp } from './app';
import { closePool } from '../db/connection';

const PORT = parseInt(process.env.PORT || '3001', 10);

/**
 * Starts the Express server with graceful shutdown support.
 *
 * On SIGTERM / SIGINT:
 *  1. Stops accepting new connections (server.close)
 *  2. Closes the mssql connection pool
 *  3. Exits the process
 */
export async function startServer(): Promise<void> {
  const app = buildApp();

  const server = app.listen(PORT, () => {
    console.log(`[Server] Listening on http://localhost:${PORT}`);
  });

  const shutdown = async (signal: string) => {
    console.log(`[Server] Received ${signal} — shutting down gracefully...`);
    server.close(async () => {
      console.log('[Server] HTTP server closed');
      await closePool();
      console.log('[Server] DB pool closed');
      process.exit(0);
    });

    // Force exit after 10s if graceful shutdown fails
    setTimeout(() => {
      console.error('[Server] Forced shutdown after timeout');
      process.exit(1);
    }, 10_000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}
