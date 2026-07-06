import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import type { ILoginRequest, ILoginResponse } from '@masivo-msg/shared';

/**
 * Backend API base URL.
 * In development, the Next.js dev server proxies /api to this target.
 */
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

/**
 * NextAuth configuration.
 *
 * Uses CredentialsProvider to validate credentials against the
 * backend /api/auth/login endpoint. The returned JWT from the backend
 * is stored in the NextAuth JWT session so it can be used as a Bearer
 * token for subsequent API calls.
 */
export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        username: { label: 'Usuario', type: 'text' },
        password: { label: 'Contraseña', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          return null;
        }

        try {
          const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              username: credentials.username,
              password: credentials.password,
            } satisfies ILoginRequest),
          });

          if (!res.ok) {
            return null;
          }

          const data: ILoginResponse = await res.json();

          // Return the user + token so they're available in the JWT callback
          return {
            id: String(data.user.id),
            name: data.user.nombre,
            email: data.user.username,
            // Custom fields stored in the JWT via callbacks
            backendToken: data.token,
            rol: data.user.rol,
          };
        } catch {
          return null;
        }
      },
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 8 * 60 * 60, // 8 hours
  },
  callbacks: {
    async jwt({ token, user }) {
      // Persist backend token and user fields into the JWT
      if (user) {
        token.backendToken = (user as Record<string, unknown>).backendToken as string;
        token.rol = (user as Record<string, unknown>).rol as string;
      }
      return token;
    },
    async session({ session, token }) {
      // Expose backend token and extra fields to the client session
      if (session.user) {
        (session.user as Record<string, unknown>).backendToken = token.backendToken;
        (session.user as Record<string, unknown>).rol = token.rol;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
  secret: process.env.NEXTAUTH_SECRET || 'dev-nextauth-secret-change-in-production',
};
