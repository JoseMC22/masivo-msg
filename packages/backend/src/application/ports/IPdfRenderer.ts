import type { PredialRow } from '../../domain/entities/PredialRow';
import type { ArbitriosRow } from '../../domain/entities/ArbitriosRow';
import type { ArbitriosPlantillaRow } from '../../domain/entities/ArbitriosPlantillaRow';
import type { PlantillaPredialRow } from '../../domain/entities/PlantillaPredialRow';

/**
 * Port interface for PDF rendering.
 * The infrastructure layer implements this with @react-pdf/renderer.
 */
export interface IPdfRenderer {
  /** Render a range of Predial rows into a single merged PDF buffer. */
  renderPredialRange(rows: PredialRow[]): Promise<Buffer>;

  /** Render a range of Arbitrios rows into a single merged PDF buffer. */
  renderArbitriosRange(rows: ArbitriosRow[]): Promise<Buffer>;

  /** Render a range of Plantilla Predial rows (2 A4 pages per row). */
  renderPlantillaPredialRange(rows: PlantillaPredialRow[]): Promise<Buffer>;

  /** Render a range of Arbitrios Plantilla rows (1 A4 page per row). */
  renderArbitriosPlantillaRange(rows: ArbitriosPlantillaRow[]): Promise<Buffer>;
}
