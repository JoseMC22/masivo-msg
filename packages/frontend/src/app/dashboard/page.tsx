'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Home, ClipboardList, Loader2 } from 'lucide-react';
import { NavMenu } from '@/components/NavMenu';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';

const iconMap: Record<string, React.ReactNode> = {
  home: <Home className="h-8 w-8 text-primary" />,
  clipboard: <ClipboardList className="h-8 w-8 text-primary" />,
};

/**
 * Dashboard page — main landing page after login.
 *
 * Shows a welcome message with the user's name and
 * navigation cards linking to each feature.
 */
export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/login');
    }
  }, [status, router]);

  if (status === 'loading') {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!session) return null;

  const userName = session.user?.name || session.user?.email || 'Usuario';

  const cards = [
    {
      title: 'Predial',
      description: 'Impresión masiva de códigos prediales',
      href: '/predial',
      iconKey: 'home',
    },
    {
      title: 'Arbitrios',
      description: 'Impresión masiva de códigos de arbitrios',
      href: '/arbitrios',
      iconKey: 'clipboard',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <NavMenu userName={userName} />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <section className="mb-10 rounded-[2rem] border border-slate-200/80 bg-card/95 p-8 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.18)] backdrop-blur-xl sm:p-10">
          <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-center">
            <div>
              <p className="text-sm uppercase tracking-[0.32em] text-secondary">Bienvenido de vuelta</p>
              <h1 className="mt-4 text-4xl font-semibold text-foreground">Hola, {userName}</h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
                Accede a tus impresiones masivas, revisa el historial y genera nuevos trabajos con una interfaz moderna diseñada para velocidad y claridad.
              </p>
            </div>

            </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-3">
          {cards.map((card) => (
            <button
              key={card.href}
              onClick={() => router.push(card.href)}
              className="group rounded-[1.75rem] border border-slate-200/80 bg-card p-6 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-3xl bg-primary/10 text-primary">
                {iconMap[card.iconKey]}
              </div>
              <CardTitle className="text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                {card.title}
              </CardTitle>
              <CardDescription>{card.description}</CardDescription>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
