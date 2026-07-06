'use client';

import { useState, type FormEvent } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import { BrandLogo } from '@/components/BrandLogo';

/**
 * Login page with username/password form in a card layout.
 *
 * Uses next-auth's signIn("credentials") which calls the
 * CredentialsProvider defined in lib/auth.ts, which in turn
 * validates against the backend /api/auth/login endpoint.
 *
 * On success: redirects to /dashboard
 * On error: displays error message inside the card
 */
export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const result = await signIn('credentials', {
        username,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError('Usuario o contraseña incorrectos');
        return;
      }

      if (result?.ok) {
        router.push('/dashboard');
      }
    } catch {
      setError('Error de conexión con el servidor');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[url('/screen.png')] bg-cover bg-center bg-no-repeat px-4 py-10">
      <div className="absolute inset-0 bg-slate-950/40" />
      <div className="relative z-10 grid w-full max-w-5xl gap-8 lg:grid-cols-[1.2fr_1fr]">
        <section className="flex flex-col justify-center rounded-[2rem] bg-primary/15 p-8 shadow-[0_40px_120px_-48px_rgba(45,90,39,0.45)] backdrop-blur-xl sm:p-10">
          <div className="mb-6 flex items-center gap-3">
            <BrandLogo />
          </div>
          <p className="max-w-xl text-sm leading-7 text-muted-foreground">
            Gestiona y genera impresiones masivas de códigos tributarios con un diseño moderno y rápido. Accede a Predial, Arbitrios y el historial de trabajos desde un panel central.
          </p>
          <div className="mt-10 rounded-3xl bg-white/80 p-6 shadow-inner shadow-slate-200/70 ring-1 ring-slate-200/60 backdrop-blur-md">
            <p className="text-sm font-semibold uppercase tracking-[0.26em] text-foreground">Tus próximos pasos</p>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li>• Inicia sesión con tu usuario y contraseña.</li>
              <li>• Revisa tus trabajos recientes desde Historial.</li>
              <li>• Imprime tus códigos con un solo clic.</li>
            </ul>
          </div>
        </section>

        <Card className="overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-card/95 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.12)]">
          <CardHeader className="text-center bg-slate-50/90 p-8">
            <CardTitle className="text-3xl">Iniciar sesión</CardTitle>
            <CardDescription>Ingresa tus credenciales para continuar</CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="username">Usuario</Label>
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Ingresa tu usuario"
                  disabled={isLoading}
                  required
                  autoFocus
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingresa tu contraseña"
                  disabled={isLoading}
                  required
                />
              </div>

              {error && (
                <div className="rounded-3xl bg-destructive/10 p-3 text-sm text-destructive">
                  {error}
                </div>
              )}

              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Ingresando...
                  </span>
                ) : (
                  'Ingresar'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
