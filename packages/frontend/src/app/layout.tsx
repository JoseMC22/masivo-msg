import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Providers } from './providers';
import '../globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'MASIVO MDSG — Impresión Masiva',
  description: 'Sistema de impresión masiva de códigos tributarios',
};

/**
 * Root layout wrapping all pages.
 * - Inter font from Google Fonts
 * - shadcn CSS variables (applied via globals.css)
 * - SessionProvider for next-auth
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={inter.className}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
