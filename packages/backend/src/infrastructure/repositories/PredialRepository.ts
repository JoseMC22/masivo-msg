import mssql from 'mssql';
import { getPool } from '../db/connection';
import type { IPredialRepository } from '../../domain/repositories/IPredialRepository';
import type { PredialRow } from '../../domain/entities/PredialRow';

/**
 * Infrastructure-level repository that calls the Predial SP
 * and maps result-set rows to domain PredialRow entities.
 *
 * SP name placeholder — update SP_PREDIAL_GET_BY_RANGO to match
 * the actual stored procedure name once confirmed by the DB team.
 */
export class PredialRepository implements IPredialRepository {
  async getByRango(desde: number, hasta: number): Promise<PredialRow[]> {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('desde', mssql.Int, desde)
      .input('hasta', mssql.Int, hasta)
      .execute('SP_PREDIAL_GET_BY_RANGO');

    return result.recordset.map((row) => this.toDomain(row));
  }

  private toDomain(row: Record<string, unknown>): PredialRow {
    return {
      contribuyenteId: this.intVal(row.contribuyenteId ?? row.ContribuyenteId),
      codigoContribuyente: this.intVal(
        row.codigoContribuyente ?? row.CodigoContribuyente,
      ),
      nombre: this.strVal(row.nombre ?? row.Nombre),
      domicilio: this.strVal(row.domicilio ?? row.Domicilio),
      partidaInmobiliaria: this.strVal(
        row.partidaInmobiliaria ?? row.PartidaInmobiliaria ?? '',
      ),
      claveCatastral: this.strVal(
        row.claveCatastral ?? row.ClaveCatastral ?? '',
      ),
      ubicacion: this.strVal(row.ubicacion ?? row.Ubicacion ?? ''),
      ejercicio: this.intVal(row.ejercicio ?? row.Ejercicio),
      baseImponible: this.numVal(row.baseImponible ?? row.BaseImponible),
      alicuota: this.numVal(row.alicuota ?? row.Alicuota),
      total: this.numVal(row.total ?? row.Total),
      estado: this.strVal(row.estado ?? row.Estado ?? ''),
      periodo: this.strVal(row.periodo ?? row.Periodo ?? ''),
      vencimiento: this.strVal(row.vencimiento ?? row.Vencimiento ?? ''),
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
