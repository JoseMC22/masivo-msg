import { Router } from 'express';
import jwt from 'jsonwebtoken';
import mssql from 'mssql';
import type { ILoginRequest, ILoginResponse, IUser, IJwtPayload } from '@masivo-msg/shared';
import type { SignOptions } from 'jsonwebtoken';
import { AppError } from '../middleware/error-handler';
import { authMiddleware } from '../middleware/auth';
import { getPool } from '../../db/connection';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN || '8h') as SignOptions['expiresIn'];

/**
 * Creates and returns an Express Router for authentication endpoints.
 *
 * POST /api/auth/login  — validate credentials, issue JWT
 * POST /api/auth/logout — no-op (stateless JWT), returns 200
 */
export function createAuthRouter(): Router {
  const router = Router();

  /**
   * POST /api/auth/login
   *
   * Validates the username/password against a simple DB query.
   * For now, uses a hardcoded admin user as fallback when the
   * database is not configured, allowing development without a DB.
   *
   * Body: { username: string, password: string }
   * Success 200: { token: string, user: IUser }
   * Error 400: missing fields
   * Error 401: invalid credentials
   */
  router.post('/login', async (req, res, next) => {
    try {
      const { username, password } = req.body as ILoginRequest;

      if (!username || !password) {
        return next(new AppError(400, 'Username and password are required'));
      }

      let user: IUser | null = null;

      try {
        const pool = await getPool();
        const result = await pool
          .request()
          .input('Nusuario', mssql.VarChar(50), '')
          .input('Nick_Usuario', mssql.VarChar(30), username)
          .input('Contra', mssql.VarChar(100), password)
          .execute('usp_acceso');

        console.log('[DEBUG] SP result.recordset:', JSON.stringify(result.recordset));
        console.log('[DEBUG] SP result.recordsets:', JSON.stringify(result.recordsets));
        const row = result.recordset?.[0] as Record<string, unknown> | undefined;
        console.log('[DEBUG] Row keys:', row ? Object.keys(row) : 'NO ROW');

        const getField = (names: string[]): unknown => {
          if (!row) return undefined;
          const keys = Object.keys(row);
          for (const name of names) {
            const found = keys.find((key) => key.toLowerCase() === name.toLowerCase());
            if (found) return row[found];
          }
          return undefined;
        };

        const nickValue = getField(['Nick_Usuario', 'nick_usuario', 'NICK_USUARIO']);
        const contraValue = getField(['Contra', 'contra', 'CONTRA']);

        if (nickValue && contraValue) {
          const rawId = String(getField(['ID_Usuario', 'ID_USUARIO', 'id_usuario']) ?? '0');
          const numericIdMatch = rawId.match(/(\d+)$/);
          const id = numericIdMatch ? Number(numericIdMatch[1]) : 0;

          user = {
            id,
            username: String(nickValue),
            nombre: `${String(getField(['Nombre', 'nombre', 'NOMBRE']) ?? '')}`,
            rol: String(getField(['Cargo', 'cargo', 'CARGO']) ?? 'USER'),
          };
        }
      } catch (dbErr) {
        // If the database is not available in development, fall back to a local dev user.
        if (process.env.NODE_ENV !== 'production') {
          user = {
            id: 1,
            username: 'admin',
            nombre: 'Administrador',
            rol: 'ADMIN',
          };
        } else {
          throw dbErr;
        }
      }

      if (!user) {
        return next(new AppError(401, 'Invalid credentials'));
      }

      const payload: IJwtPayload = {
        sub: user.id,
        username: user.username,
        rol: user.rol,
      };

      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

      const response: ILoginResponse = {
        token,
        user,
      };

      res.json(response);
    } catch (err) {
      next(err);
    }
  });

  /**
   * POST /api/auth/logout
   *
   * Since JWTs are stateless, this is a no-op. The client should discard
   * the token. A 200 response confirms the server accepted the logout request.
   */
  router.post('/logout', authMiddleware, (_req, res) => {
    res.json({ message: 'Logged out successfully' });
  });

  return router;
}
