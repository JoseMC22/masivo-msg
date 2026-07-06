'use client';

import { useEffect, useState, useCallback } from 'react';
import { CheckCircle2, XCircle, Loader2, Download } from 'lucide-react';
import { subscribeToProgress, downloadPdf } from '@/lib/api';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
} from '@/components/ui/card';

interface ProgressBarProps {
  /** ID of the running print job */
  jobId: number | null;
  /** Called when the job reaches a terminal state */
  onComplete?: (jobId: number) => void;
  /** Called on error */
  onError?: (error: string) => void;
}

type ProgressState =
  | { status: 'idle' }
  | { status: 'connecting' }
  | { status: 'processing'; codigo?: number }
  | { status: 'completed'; cantidad: number; errores: number }
  | { status: 'failed' };

/**
 * SSE-connected progress bar that displays the current/total progress
 * of a print job and provides a download link when complete.
 */
export function ProgressBar({
  jobId,
  onComplete,
  onError,
}: ProgressBarProps) {
  const { data: session } = useSession();
  const [state, setState] = useState<ProgressState>({ status: 'idle' });
  const [downloading, setDownloading] = useState(false);

  const handleEvent = useCallback(
    (data: Record<string, unknown>) => {
      switch (data.estado) {
        case 'CONNECTED':
          setState({ status: 'connecting' });
          break;
        case 'PROCESSING':
          setState({
            status: 'processing',
            codigo: data.codigo as number | undefined,
          });
          break;
        case 'COMPLETED':
          setState({
            status: 'completed',
            cantidad: (data.cantidad as number) || 0,
            errores: (data.errores as number) || 0,
          });
          if (jobId) onComplete?.(jobId);
          break;
        case 'FAILED':
          setState({ status: 'failed' });
          if (onError) onError('El trabajo de impresión falló');
          break;
      }
    },
    [jobId, onComplete, onError],
  );

  useEffect(() => {
    if (!jobId || !session) return;

    const token = (session.user as Record<string, unknown>)
      ?.backendToken as string;
    if (!token) return;

    setState({ status: 'connecting' });

    const unsubscribe = subscribeToProgress(
      jobId,
      token,
      handleEvent,
      (err) => {
        onError?.(err.message);
      },
    );

    return unsubscribe;
  }, [jobId, session, handleEvent, onError]);

  const handleDownload = async () => {
    if (!jobId || !session) return;
    setDownloading(true);
    const token = (session.user as Record<string, unknown>)
      ?.backendToken as string;
    if (!token) return;

    try {
      downloadPdf(jobId, token);
    } finally {
      setDownloading(false);
    }
  };

  if (state.status === 'idle') return null;

  return (
    <Card className="mt-6">
      <CardContent className="p-4">
        {state.status === 'connecting' && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            Conectando al servidor...
          </div>
        )}

        {state.status === 'processing' && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              Procesando código {state.codigo ?? '...'}
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div className="h-full w-full animate-pulse rounded-full bg-primary" />
            </div>
          </div>
        )}

        {state.status === 'completed' && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-green-600">
              <CheckCircle2 className="h-5 w-5" />
              <span className="font-medium">Impresión completada</span>
            </div>

            <div className="text-sm text-muted-foreground">
              {state.cantidad > 0 && (
                <span>{state.cantidad} códigos procesados</span>
              )}
              {state.errores > 0 && (
                <span className="ml-2 text-destructive">
                  ({state.errores} errores)
                </span>
              )}
            </div>

            <Button onClick={handleDownload} disabled={downloading} size="sm">
              <Download className="mr-1 h-4 w-4" />
              {downloading ? 'Descargando...' : 'Descargar PDF'}
            </Button>
          </div>
        )}

        {state.status === 'failed' && (
          <div className="flex items-center gap-2 text-sm text-destructive">
            <XCircle className="h-5 w-5" />
            <span className="font-medium">
              Error en la impresión. Intente nuevamente.
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
