/**
 * Augment Express Request to carry the authenticated user's ID.
 * Set by the JWT auth middleware in Phase 4.
 */
declare namespace Express {
  interface Request {
    userId?: number;
  }
}
