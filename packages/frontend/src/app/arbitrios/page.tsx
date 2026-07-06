'use client';

import { useState, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { NavMenu } from '@/components/NavMenu';
import { printArbitriosPlantilla } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

/**
 * Arbitrios print page — uses the new single-page Plantilla template
 * backed by ImpresionReportes SP.
 * Generates PDF directly and triggers print.
 */
export default function ArbitriosPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [anio, setAnio] = useState('2026');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/login');
    }
  }, [status, router]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!session) return;
      setError(null);

      const desdeNum = parseInt(desde, 10);
      const hastaNum = parseInt(hasta, 10);

      if (Number.isNaN(desdeNum) || Number.isNaN(hastaNum)) {
        setError('Ambos valores deben ser números enteros');
        return;
      }
      if (desdeNum < 1 || hastaNum < 1) {
        setError('Los valores deben ser positivos');
        return;
      }
      if (desdeNum > hastaNum) {
        setError('"Desde" debe ser menor o igual a "Hasta"');
        return;
      }
      if (hastaNum - desdeNum > 5000) {
        setError('El rango no puede exceder 5,000 códigos');
        return;
      }
      if (!anio) {
        setError('El año es obligatorio');
        return;
      }

      setIsLoading(true);

      try {
        const pdfBlob = await printArbitriosPlantilla(desdeNum, hastaNum, anio, session);

        // Create iframe to display and print the PDF
        const iframe = document.createElement('iframe');
        iframe.style.position = 'absolute';
        iframe.style.width = '0';
        iframe.style.height = '0';
        iframe.style.border = 'none';

        const blobUrl = URL.createObjectURL(pdfBlob);
        iframe.src = blobUrl;
        document.body.appendChild(iframe);

        iframe.onload = () => {
          try {
            setTimeout(() => {
              iframe.contentWindow?.print();
              setTimeout(() => {
                document.body.removeChild(iframe);
                URL.revokeObjectURL(blobUrl);
              }, 1000);
            }, 500);
          } catch (printErr) {
            console.error('Error printing:', printErr);
            const newWindow = window.open(blobUrl, '_blank');
            if (newWindow) {
              newWindow.onload = () => newWindow.print();
            }
          }
        };
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Error al generar el PDF',
        );
      } finally {
        setIsLoading(false);
      }
    },
    [session, anio, desde, hasta],
  );

  if (status === 'loading') {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!session) return null;

  const userName = session.user?.name || session.user?.email || 'Usuario';

  return (
    <div className="min-h-screen bg-muted">
      <NavMenu userName={userName} />

      <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">
            Impresión Arbitrios
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Ingrese el año y rango de códigos de contribuyente a imprimir
          </p>
        </div>

        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="anio">Año</Label>
                <Input
                  id="anio"
                  type="text"
                  value={anio}
                  onChange={(e) => setAnio(e.target.value)}
                  placeholder="2026"
                  disabled={isLoading}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="desde">Desde</Label>
                  <Input
                    id="desde"
                    type="number"
                    min="1"
                    value={desde}
                    onChange={(e) => setDesde(e.target.value)}
                    placeholder="Código inicial"
                    disabled={isLoading}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hasta">Hasta</Label>
                  <Input
                    id="hasta"
                    type="number"
                    min="1"
                    value={hasta}
                    onChange={(e) => setHasta(e.target.value)}
                    placeholder="Código final"
                    disabled={isLoading}
                    required
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                  {error}
                </div>
              )}

              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generando PDF...
                  </span>
                ) : (
                  'Imprimir Arbitrios'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
