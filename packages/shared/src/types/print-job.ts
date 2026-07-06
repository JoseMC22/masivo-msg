/**
 * Possible states of a print job lifecycle.
 */
export enum PrintJobStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

/**
 * Represents a bulk print job record.
 */
export interface IPrintJob {
  id: number;
  userId: number;
  tipoImpuesto: 'PREDIAL' | 'ARBITRIOS' | 'PLANTILLA_PREDIAL';
  desde: number;
  hasta: number;
  cantidad: number;
  errores: number;
  estado: PrintJobStatus;
  createdAt: Date;
  completedAt: Date | null;
}

/**
 * Represents a single item (taxpayer) within a print job.
 */
export interface IPrintJobItem {
  id: number;
  printJobId: number;
  codigoContribuyente: string;
  estado: string;
  printedAt: Date | null;
  errorMessage: string | null;
}
