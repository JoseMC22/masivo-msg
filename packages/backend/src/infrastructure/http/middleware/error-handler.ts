import type { Request, Response, NextFunction } from 'express';

/**
 * Known application error with a deterministic HTTP status code.
 * Throw this from use cases or infrastructure when the error is expected
 * (e.g. invalid input, missing resource, auth failure).
 */
export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

/**
 * Global Express error handler middleware.
 *
 * - AppError → known status code + JSON { error }
 * - Everything else → 500 Internal Server Error
 *
 * Must be registered AFTER all routes so Express recognises
 * the 4-parameter signature as an error handler.
 */
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  // Ensure CSP header is permissive for API error responses in dev
  try {
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; connect-src 'self' http://localhost:3000 http://localhost:3001 ws: wss:; img-src 'self' data:;"
    );
  } catch {
    // ignore header setting failures
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  console.error('[ErrorHandler] Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
}
