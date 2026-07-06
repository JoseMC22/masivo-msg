'use client';

import { SessionProvider } from 'next-auth/react';

/**
 * Client-side providers wrapper.
 * SessionProvider from next-auth must be rendered on the client.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
