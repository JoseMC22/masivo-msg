import type { IPrintJob } from '@masivo-msg/shared';

/** Input data required to create a new print job. */
export interface CreatePrintJobInput {
  userId: number;
  tipoImpuesto: 'PREDIAL' | 'ARBITRIOS' | 'PLANTILLA_PREDIAL';
  desde: number;
  hasta: number;
}

/** Input data required to add an item (taxpayer) to a print job. */
export interface AddPrintJobItemInput {
  printJobId: number;
  codigoContribuyente: string;
  estado?: string;
  errorMessage?: string | null;
}

/**
 * Repository interface for PrintJob / PrintJobItem CRUD operations.
 * The infrastructure layer implements this via direct SQL queries.
 */
export interface IPrintJobRepository {
  /** Create a new print job in PENDING state. Returns the full IPrintJob record. */
  create(input: CreatePrintJobInput): Promise<IPrintJob>;

  /**
   * Update the estado (and optionally cantidad/errores) for a print job.
   * Sets CompletedAt when estado is COMPLETED or FAILED.
   */
  updateStatus(
    id: number,
    estado: string,
    cantidad?: number,
    errores?: number,
  ): Promise<void>;

  /** Insert a PrintJobItem row tracking one taxpayer code in the job. */
  addItem(input: AddPrintJobItemInput): Promise<void>;

  /** Get paginated print job history, newest first. */
  getHistory(page?: number, limit?: number): Promise<IPrintJob[]>;
}
