import mssql from 'mssql';
import { getPool } from '../db/connection';
import type { IArbitriosPlantillaRepository } from '../../domain/repositories/IArbitriosPlantillaRepository';
import type { ArbitriosPlantillaRow } from '../../domain/entities/ArbitriosPlantillaRow';

/**
 * Infrastructure-level repository that calls dbo.ImpresionReportes SP
 * and maps result-set rows to ArbitriosPlantillaRow domain entities.
 *
 * SP parameters: @IdInicio, @IdFinal, @Anio
 */
export class ArbitriosPlantillaRepository implements IArbitriosPlantillaRepository {
  async findRange(
    anio: string,
    desde: number,
    hasta: number,
  ): Promise<ArbitriosPlantillaRow[]> {
    console.log('[ArbitriosPlantillaRepo] findRange called', { anio, desde, hasta });
    const pool = await getPool();
    console.log('[ArbitriosPlantillaRepo] Pool acquired, executing dbo.ImpresionReportes...');

    let result;
    try {
      result = await pool
        .request()
        .input('IdInicio', mssql.NVarChar(50), String(desde))
        .input('IdFinal', mssql.NVarChar(50), String(hasta))
        .input('Anio', mssql.NVarChar(10), anio)
        .execute('dbo.ImpresionReportes');
      console.log('[ArbitriosPlantillaRepo] SP executed, rows:', result.recordset.length);
    } catch (spErr) {
      console.error('[ArbitriosPlantillaRepo] SP execution FAILED:', spErr);
      throw spErr;
    }

    if (result.recordset.length > 0) {
      const firstRow = result.recordset[0] as Record<string, unknown>;
      console.log('[ArbitriosPlantillaRepo] Column names:', Object.keys(firstRow).join(', '));
      console.log('[ArbitriosPlantillaRepo] First row values sample:', 
        JSON.stringify(
          Object.fromEntries(
            Object.entries(firstRow).map(([k, v]) => [k, typeof v === 'number' ? v : String(v).substring(0, 40)])
          )
        )
      );
    } else {
      console.log('[ArbitriosPlantillaRepo] NO ROWS returned from SP');
    }

    return result.recordset.map((row: Record<string, unknown>) =>
      this.toDomain(row),
    );
  }

  /**
   * Case-insensitive column lookup — builds a lookup map once per row.
   */
  private ciLookup(row: Record<string, unknown>): Map<string, unknown> {
    const map = new Map<string, unknown>();
    for (const [key, value] of Object.entries(row)) {
      map.set(key.toLowerCase(), value);
    }
    return map;
  }

  private ciGet(lookup: Map<string, unknown>, ...names: string[]): unknown {
    for (const name of names) {
      const val = lookup.get(name.toLowerCase());
      if (val !== undefined) return val;
    }
    return undefined;
  }

  private toDomain(row: Record<string, unknown>): ArbitriosPlantillaRow {
    const lk = this.ciLookup(row);

    return {
      codigo: this.strVal(this.ciGet(lk, 'CODIGO_CONTRIB1', 'codigo_contrib1', 'CodigoContrib1')),
      nombre: this.strVal(this.ciGet(lk, 'Nombre', 'nombre')),
      direccion: this.strVal(this.ciGet(lk, 'direccion', 'Direccion')),
      dniRuc: this.strVal(this.ciGet(lk, 'DNI_RUC', 'dni_ruc', 'DniRuc')),
      fechaActual: this.toSpanishDate(this.strVal(this.ciGet(lk, 'FechaActualT', 'fechaActualT'))),

      cantidadPredios: this.intVal(this.ciGet(lk, 'CANT_PU', 'cant_pu', 'CantPu')),

      monto1: this.numVal(this.ciGet(lk, 'M1', 'm1')),
      pago1: this.numVal(this.ciGet(lk, 'PAGO1', 'pago1', 'Pago1')),
      fechaPago1: this.strVal(this.ciGet(lk, 'F1PAGO', 'f1pago', 'F1Pago')),
      vencimiento1: this.strVal(this.ciGet(lk, 'V1PAGO', 'v1pago', 'V1Pago')),

      monto2: this.numVal(this.ciGet(lk, 'M2', 'm2')),
      pago2: this.numVal(this.ciGet(lk, 'PAGO2', 'pago2', 'Pago2')),
      fechaPago2: this.strVal(this.ciGet(lk, 'F2PAGO', 'f2pago', 'F2Pago')),
      vencimiento2: this.strVal(this.ciGet(lk, 'V2PAGO', 'v2pago', 'V2Pago')),

      monto3: this.numVal(this.ciGet(lk, 'M3', 'm3')),
      pago3: this.numVal(this.ciGet(lk, 'PAGO3', 'pago3', 'Pago3')),
      fechaPago3: this.strVal(this.ciGet(lk, 'F3PAGO', 'f3pago', 'F3Pago')),
      vencimiento3: this.strVal(this.ciGet(lk, 'V3PAGO', 'v3pago', 'V3Pago')),

      monto4: this.numVal(this.ciGet(lk, 'M4', 'm4')),
      pago4: this.numVal(this.ciGet(lk, 'PAGO4', 'pago4', 'Pago4')),
      fechaPago4: this.strVal(this.ciGet(lk, 'F4PAGO', 'f4pago', 'F4Pago')),
      vencimiento4: this.strVal(this.ciGet(lk, 'V4PAGO', 'v4pago', 'V4Pago')),

      impuesto: this.numVal(this.ciGet(lk, 'IMPUESTO', 'impuesto', 'Impuesto', 'Importe', 'Total', 'Monto')),
      anio: this.strVal(this.ciGet(lk, 'ANIO', 'anio', 'Anio')),
    };
  }

    /** Parse a number, returning 0 for NaN. */
  private intVal(v: unknown): number {
    const n = Number(v);
    return Number.isNaN(n) ? 0 : n;
  }

  /**
   * Parse a numeric value, handling formatted currency strings like "S/.24.00".
   * The SP ImpresionReportes returns monetary fields as formatted strings
   * (e.g. "S/.2.00", "S/.6.00", "S/.24.00") instead of plain numbers.
   */
  private numVal(v: unknown): number {
    if (v === null || v === undefined) return 0;
    const str = String(v).trim();
    // Remove "S/." prefix, thousand separators, and any non-numeric chars except . and -
    const cleaned = str.replace(/S\/\.\s*/gi, '').replace(/,/g, '').trim();
    const n = parseFloat(cleaned);
    return Number.isNaN(n) ? 0 : n;
  }

  private strVal(v: unknown): string {
    if (v === null || v === undefined) return '';
    return String(v).trim();
  }

  /**
   * Convert English month names in a date string to Spanish (Peru).
   * The SP may return FechaActualT with English month names like "July".
   */
  private toSpanishDate(raw: string): string {
    const months: Record<string, string> = {
      january: 'Enero', jan: 'Enero',
      february: 'Febrero', feb: 'Febrero',
      march: 'Marzo', mar: 'Marzo',
      april: 'Abril', apr: 'Abril',
      may: 'Mayo',
      june: 'Junio', jun: 'Junio',
      july: 'Julio', jul: 'Julio',
      august: 'Agosto', aug: 'Agosto',
      september: 'Setiembre', sep: 'Setiembre',
      october: 'Octubre', oct: 'Octubre',
      november: 'Noviembre', nov: 'Noviembre',
      december: 'Diciembre', dec: 'Diciembre',
    };
    return raw.replace(/\b([A-Za-z]+)\b/g, (word) => {
      const lower = word.toLowerCase();
      return months[lower] ?? word;
    });
  }
}
