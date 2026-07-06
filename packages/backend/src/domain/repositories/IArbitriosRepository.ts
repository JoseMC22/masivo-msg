import type { ArbitriosRow } from '../entities/ArbitriosRow';

/**
 * Repository interface for Arbitrios taxpayer data retrieval.
 * The infrastructure layer implements this by calling the relevant SP.
 */
export interface IArbitriosRepository {
  /** Fetch all Arbitrios rows within the given taxpayer code range (inclusive). */
  getByRango(desde: number, hasta: number): Promise<ArbitriosRow[]>;
}
