import type { PredialRow } from '../entities/PredialRow';

/**
 * Repository interface for Predial taxpayer data retrieval.
 * The infrastructure layer implements this by calling the relevant SP.
 */
export interface IPredialRepository {
  /** Fetch all Predial rows within the given taxpayer code range (inclusive). */
  getByRango(desde: number, hasta: number): Promise<PredialRow[]>;
}
