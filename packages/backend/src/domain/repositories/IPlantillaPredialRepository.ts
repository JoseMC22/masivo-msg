import type { PlantillaPredialRow } from '../entities/PlantillaPredialRow';

/**
 * Repository interface for Plantilla Predial taxpayer data retrieval
 * from dbo.MasivoIP2. Uses row-range + year (not taxpayer code range).
 */
export interface IPlantillaPredialRepository {
  /**
   * Fetch Plantilla Predial rows within the given row range and year.
   * @param anio - Fiscal year as string (e.g. '2024')
   * @param desde - Starting row number (inclusive)
   * @param hasta - Ending row number (inclusive)
   * @param codigo - Optional taxpayer code filter
   */
  findRange(
    anio: string,
    desde: number,
    hasta: number,
    codigo?: string,
  ): Promise<PlantillaPredialRow[]>;
}
