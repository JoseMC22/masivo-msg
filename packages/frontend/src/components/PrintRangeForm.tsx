'use client';

import { useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface PrintRangeFormProps {
  /** Label for the tax type (e.g. "Predial" or "Arbitrios") */
  taxType: string;
  /** Called when the user submits a valid range */
  onSubmit: (desde: number, hasta: number) => Promise<void>;
  /** Whether a print job is currently running */
  isLoading: boolean;
}

/**
 * Reusable form component for entering a taxpayer code range.
 *
 * Inputs:
 *  - "Desde" (starting code)
 *  - "Hasta" (ending code)
 *
 * Validates that desde <= hasta and both are positive integers.
 */
export function PrintRangeForm({
  taxType,
  onSubmit,
  isLoading,
}: PrintRangeFormProps) {
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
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

    try {
      await onSubmit(desdeNum, hastaNum);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error al iniciar la impresión',
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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
            Imprimiendo...
          </span>
        ) : (
          `Imprimir ${taxType}`
        )}
      </Button>
    </form>
  );
}
