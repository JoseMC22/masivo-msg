import mssql from 'mssql';
import { getPool } from '../db/connection';
import type { IArbitriosRepository } from '../../domain/repositories/IArbitriosRepository';
import type { ArbitriosRow } from '../../domain/entities/ArbitriosRow';

/**
 * Infrastructure-level repository that calls the Arbitrios SP
 * and maps result-set rows to domain ArbitriosRow entities.
 *
 * SP name placeholder — update SP_ARBITRIOS_GET_BY_RANGO to match
 * the actual stored procedure name once confirmed by the DB team.
 */
export class ArbitriosRepository implements IArbitriosRepository {
  async getByRango(desde: number, hasta: number): Promise<ArbitriosRow[]> {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('desde', mssql.Int, desde)
      .input('hasta', mssql.Int, hasta)
      .execute('SP_ARBITRIOS_GET_BY_RANGO');

    return result.recordset.map((row) => this.toDomain(row));
  }

  private toDomain(row: Record<string, unknown>): ArbitriosRow {
    return {
      contribuyenteId: this.intVal(row.contribuyenteId ?? row.ContribuyenteId),
      codigoContribuyente: this.intVal(
        row.codigoContribuyente ?? row.CodigoContribuyente,
      ),
      nombre: this.strVal(row.nombre ?? row.Nombre),
      domicilio: this.strVal(row.domicilio ?? row.Domicilio),
      ejercicio: this.intVal(row.ejercicio ?? row.Ejercicio),
      baseImponible: this.numVal(row.baseImponible ?? row.BaseImponible),
      alicuota: this.numVal(row.alicuota ?? row.Alicuota),
      total: this.numVal(row.total ?? row.Total),
      estado: this.strVal(row.estado ?? row.Estado ?? ''),
      periodo: this.strVal(row.periodo ?? row.Periodo ?? ''),
      vencimiento: this.strVal(row.vencimiento ?? row.Vencimiento ?? ''),
      rubro: this.strVal(row.rubro ?? row.Rubro ?? ''),
      rubroDescripcion: this.strVal(
        row.rubroDescripcion ?? row.RubroDescripcion ?? '',
      ),
    };
  }

  private intVal(v: unknown): number {
    const n = Number(v);
    return Number.isNaN(n) ? 0 : n;
  }

  private numVal(v: unknown): number {
    const n = Number(v);
    return Number.isNaN(n) ? 0 : n;
  }

  private strVal(v: unknown): string {
    if (v === null || v === undefined) return '';
    return String(v);
  }
}
