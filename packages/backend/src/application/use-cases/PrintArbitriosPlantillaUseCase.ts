import type { IArbitriosPlantillaRepository } from '../../domain/repositories/IArbitriosPlantillaRepository';
import type { IPdfRenderer } from '../ports/IPdfRenderer';

export interface PrintArbitriosPlantillaResult {
  pdfBuffer: Buffer;
  count: number;
}

/**
 * Orchestrates a direct Arbitrios Plantilla PDF generation:
 *   1. Fetches data from ImpresionReportes SP via repository
 *   2. Renders the PDF via the renderer
 *   3. Returns the buffer for direct download (no job tracking)
 */
export class PrintArbitriosPlantillaUseCase {
  constructor(
    private readonly arbitriosRepo: IArbitriosPlantillaRepository,
    private readonly pdfRenderer: IPdfRenderer,
  ) {}

  async execute(
    anio: string,
    desde: number,
    hasta: number,
  ): Promise<PrintArbitriosPlantillaResult> {
    console.log('[PrintArbitriosPlantillaUseCase] Fetching data...', { anio, desde, hasta });

    const rows = await this.arbitriosRepo.findRange(anio, desde, hasta);
    console.log('[PrintArbitriosPlantillaUseCase] Received rows:', rows.length);

    if (rows.length === 0) {
      throw new Error('No se encontraron registros para el rango indicado');
    }

    const pdfBuffer = await this.pdfRenderer.renderArbitriosPlantillaRange(rows);
    console.log('[PrintArbitriosPlantillaUseCase] PDF generated, size:', pdfBuffer.length);

    return { pdfBuffer, count: rows.length };
  }
}
