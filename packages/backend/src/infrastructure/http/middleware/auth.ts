import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import type { IJwtPayload } from '@masivo-msg/shared';
import { AppError } from './error-handler';

/**
 * JWT secret. Falls back to a dev-only default when JWT_SECRET is not set.
 * In production, always configure JWT_SECRET via environment variables.
 */
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';

/**
 * Express middleware that verifies a Bearer token from the Authorization header.
 *
 * On success:
 *  - Attaches `userId` from the JWT sub claim to `req`
 *  - Calls next()
 *
 * On failure:
 *  - Returns 401 with a descriptive error message
 */
export function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  console.log('[AUTH MIDDLEWARE] Starting...');
  const authHeader = req.headers.authorization;
  console.log('[AUTH MIDDLEWARE] Auth header:', authHeader ? 'exists' : 'MISSING');

  if (!authHeader) {
    console.log('[AUTH MIDDLEWARE] ERROR: Missing Authorization header');
    return next(new AppError(401, 'Missing Authorization header'));
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    console.log('[AUTH MIDDLEWARE] ERROR: Invalid header format');
    return next(new AppError(401, 'Invalid Authorization header format. Expected: Bearer <token>'));
  }

  const token = parts[1];
  console.log('[AUTH MIDDLEWARE] Token extracted (first 20 chars):', token.substring(0, 20));

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as unknown as IJwtPayload;
    console.log('[AUTH MIDDLEWARE] Token VERIFIED! userId:', decoded.sub);
    req.userId = decoded.sub;
    next();
  } catch (err) {
    console.error('[AUTH MIDDLEWARE] ERROR verifying token:', err);
    if (err instanceof jwt.TokenExpiredError) {
      return next(new AppError(401, 'Token expired'));
    }
    if (err instanceof jwt.JsonWebTokenError) {
      return next(new AppError(401, 'Invalid token'));
    }
    return next(new AppError(401, 'Authentication failed'));
  }
}
