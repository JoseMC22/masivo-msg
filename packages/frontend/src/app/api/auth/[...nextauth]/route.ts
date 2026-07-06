import NextAuth from 'next-auth';
import { authOptions } from '@/lib/auth';

/**
 * NextAuth App Router API route handler.
 * This handles GET and POST for all next-auth endpoints
 * (sign in, callback, sign out, session, etc.).
 */
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
