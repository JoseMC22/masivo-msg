import type { ArbitriosPlantillaRow } from '../entities/ArbitriosPlantillaRow';

/**
 * Repository interface for Arbitrios Plantilla data retrieval
 * from ImpresionReportes SP. Uses code range + year.
 */
export interface IArbitriosPlantillaRepository {
  /**
   * Fetch Arbitrios plantilla rows within the given code range and year.
   * @param anio - Fiscal year (e.g. '2026')
   * @param desde - Starting taxpayer code (inclusive)
   * @param hasta - Ending taxpayer code (inclusive)
   */
  findRange(
    anio: string,
    desde: number,
    hasta: number,
  ): Promise<ArbitriosPlantillaRow[]>;
}
