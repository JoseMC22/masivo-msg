import type { IPlantillaPredialRepository } from '../../domain/repositories/IPlantillaPredialRepository';
import type {
  IPrintJobRepository,
  CreatePrintJobInput,
} from '../../domain/repositories/IPrintJobRepository';
import type { ProgressEventBus } from '../sse/ProgressEventBus';
import type { IPdfRenderer } from '../ports/IPdfRenderer';
import type { IPdfStorage } from '../ports/IPdfStorage';

export interface PrintPlantillaPredialResult {
  jobId: number;
}

/**
 * Orchestrates a complete Plantilla Predial print job:
 *   1. Creates a PrintJob record with tipoImpuesto 'PLANTILLA_PREDIAL'
 *   2. Fetches taxpayer data from dbo.MasivoIP2 via the repository
 *   3. Tracks each taxpayer as a PrintJobItem
 *   4. Emits SSE progress events per code
 *   5. Renders the 2-page PDF (Carta Circular + Declaración Jurada) per row
 *   6. Stores the PDF buffer
 *   7. Marks the job as COMPLETED (or FAILED on error)
 *   8. Returns the job ID
 */
export class PrintPlantillaPredialUseCase {
  constructor(
    private readonly plantillaRepo: IPlantillaPredialRepository,
    private readonly printJobRepo: IPrintJobRepository,
    private readonly eventBus: ProgressEventBus,
    private readonly pdfRenderer: IPdfRenderer,
    private readonly pdfStorage: IPdfStorage,
  ) {}

  async execute(
    userId: number,
    desde: number,
    hasta: number,
    anio: string,
  ): Promise<PrintPlantillaPredialResult> {
    console.log('[PrintPlantillaPredialUseCase] Starting job:', { userId, desde, hasta, anio });

    console.log('[PrintPlantillaPredialUseCase] Creating print job in DB...');
    const job = await this.printJobRepo.create({
      userId,
      tipoImpuesto: 'PLANTILLA_PREDIAL',
      desde,
      hasta,
    });
    const jobId = job.id;
    console.log('[PrintPlantillaPredialUseCase] Print job created, ID:', jobId);

    console.log('[PrintPlantillaPredialUseCase] Updating job status to IN_PROGRESS...');
    await this.printJobRepo.updateStatus(jobId, 'IN_PROGRESS');

    try {
      console.log('[PrintPlantillaPredialUseCase] Calling plantillaRepo.findRange...');
      const rows = await this.plantillaRepo.findRange(anio, desde, hasta);
      console.log('[PrintPlantillaPredialUseCase] Received rows from SP:', rows.length, rows.length > 0 ? rows[0] : 'NO DATA');

      console.log('[PrintPlantillaPredialUseCase] Adding job items and emitting events...');
      for (const row of rows) {
        await this.printJobRepo.addItem({
          printJobId: jobId,
          codigoContribuyente: String(row.codigo),
        });
        this.eventBus.emit(String(jobId), {
          codigo: String(row.codigo),
          estado: 'PROCESSING',
        });
      }

      console.log('[PrintPlantillaPredialUseCase] Calling pdfRenderer.renderPlantillaPredialRange...');
      const pdfBuffer = await this.pdfRenderer.renderPlantillaPredialRange(rows);
      console.log('[PrintPlantillaPredialUseCase] PDF generated, size (bytes):', pdfBuffer.length);

      console.log('[PrintPlantillaPredialUseCase] Saving PDF to storage...');
      await this.pdfStorage.save(jobId, pdfBuffer);
      console.log('[PrintPlantillaPredialUseCase] PDF saved successfully');

      const errors = 0;
      console.log('[PrintPlantillaPredialUseCase] Updating job status to COMPLETED...');
      await this.printJobRepo.updateStatus(
        jobId,
        'COMPLETED',
        rows.length,
        errors,
      );

      console.log('[PrintPlantillaPredialUseCase] Emitting COMPLETED event...');
      this.eventBus.emit(String(jobId), {
        estado: 'COMPLETED',
        cantidad: rows.length,
        errores: errors,
      });

      console.log('[PrintPlantillaPredialUseCase] Job complete, returning jobId:', jobId);
      return { jobId };
    } catch (error) {
      console.error('[PrintPlantillaPredialUseCase] ERROR:', error);
      if (error instanceof Error) console.error('[PrintPlantillaPredialUseCase] Stack:', error.stack);

      console.log('[PrintPlantillaPredialUseCase] Updating job status to FAILED...');
      await this.printJobRepo.updateStatus(jobId, 'FAILED');
      this.eventBus.emit(String(jobId), { estado: 'FAILED' });
      throw error;
    }
  }
}
