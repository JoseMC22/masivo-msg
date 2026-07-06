import type { IArbitriosRepository } from '../../domain/repositories/IArbitriosRepository';
import type { IPrintJobRepository } from '../../domain/repositories/IPrintJobRepository';
import type { ProgressEventBus } from '../sse/ProgressEventBus';
import type { IPdfRenderer } from '../ports/IPdfRenderer';
import type { IPdfStorage } from '../ports/IPdfStorage';

export interface PrintArbitriosResult {
  jobId: number;
}

/**
 * Orchestrates a complete Arbitrios print job.
 * Same pattern as PrintPredialUseCase but for Arbitrios data.
 */
export class PrintArbitriosUseCase {
  constructor(
    private readonly arbitriosRepo: IArbitriosRepository,
    private readonly printJobRepo: IPrintJobRepository,
    private readonly eventBus: ProgressEventBus,
    private readonly pdfRenderer: IPdfRenderer,
    private readonly pdfStorage: IPdfStorage,
  ) {}

  async execute(
    userId: number,
    desde: number,
    hasta: number,
  ): Promise<PrintArbitriosResult> {
    const job = await this.printJobRepo.create({
      userId,
      tipoImpuesto: 'ARBITRIOS',
      desde,
      hasta,
    });
    const jobId = job.id;

    await this.printJobRepo.updateStatus(jobId, 'IN_PROGRESS');

    try {
      const rows = await this.arbitriosRepo.getByRango(desde, hasta);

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

      const pdfBuffer = await this.pdfRenderer.renderArbitriosRange(rows);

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
