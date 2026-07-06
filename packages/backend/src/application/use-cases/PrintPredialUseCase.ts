import type { IPredialRepository } from '../../domain/repositories/IPredialRepository';
import type {
  IPrintJobRepository,
  CreatePrintJobInput,
} from '../../domain/repositories/IPrintJobRepository';
import type { ProgressEventBus } from '../sse/ProgressEventBus';
import type { IPdfRenderer } from '../ports/IPdfRenderer';
import type { IPdfStorage } from '../ports/IPdfStorage';

export interface PrintPredialResult {
  jobId: number;
}

/**
 * Orchestrates a complete Predial print job:
 *   1. Creates a PrintJob record
 *   2. Fetches taxpayer data from the Predial SP
 *   3. Tracks each taxpayer as a PrintJobItem
 *   4. Emits SSE progress events per code
 *   5. Renders the full PDF via the renderer
 *   6. Stores the PDF buffer
 *   7. Marks the job as COMPLETED (or FAILED on error)
 *   8. Returns the job ID
 */
export class PrintPredialUseCase {
  constructor(
    private readonly predialRepo: IPredialRepository,
    private readonly printJobRepo: IPrintJobRepository,
    private readonly eventBus: ProgressEventBus,
    private readonly pdfRenderer: IPdfRenderer,
    private readonly pdfStorage: IPdfStorage,
  ) {}

  async execute(
    userId: number,
    desde: number,
    hasta: number,
  ): Promise<PrintPredialResult> {
    const job = await this.printJobRepo.create({ userId, tipoImpuesto: 'PREDIAL', desde, hasta });
    const jobId = job.id;

    await this.printJobRepo.updateStatus(jobId, 'IN_PROGRESS');

    try {
      const rows = await this.predialRepo.getByRango(desde, hasta);

      for (const row of rows) {
        await this.printJobRepo.addItem({
          printJobId: jobId,
          codigoContribuyente: String(row.codigoContribuyente),
        });
        this.eventBus.emit(String(jobId), {
          codigo: String(row.codigoContribuyente),
          estado: 'PROCESSING',
        });
      }

      const pdfBuffer = await this.pdfRenderer.renderPredialRange(rows);

      await this.pdfStorage.save(jobId, pdfBuffer);

      const errors = 0;
      await this.printJobRepo.updateStatus(jobId, 'COMPLETED', rows.length, errors);

      this.eventBus.emit(String(jobId), {
        estado: 'COMPLETED',
        cantidad: rows.length,
        errores: errors,
      });

      return { jobId };
    } catch (error) {
      await this.printJobRepo.updateStatus(jobId, 'FAILED');
      this.eventBus.emit(String(jobId), { estado: 'FAILED' });
      throw error;
    }
  }
}
