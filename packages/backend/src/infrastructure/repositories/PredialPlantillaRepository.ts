import mssql from 'mssql';
import { getPool } from '../db/connection';
import type { IPlantillaPredialRepository } from '../../domain/repositories/IPlantillaPredialRepository';
import type { PlantillaPredialRow } from '../../domain/entities/PlantillaPredialRow';

/**
 * Infrastructure-level repository that calls dbo.MasivoIP2
 * and maps result-set rows to PlantillaPredialRow domain entities.
 *
 * SP parameters: @Anio, @FilaInicio, @FilaFin, @codigo (nullable)
 */
export class PredialPlantillaRepository implements IPlantillaPredialRepository {
  async findRange(
    anio: string,
    desde: number,
    hasta: number,
    codigo?: string,
  ): Promise<PlantillaPredialRow[]> {
    const pool = await getPool();
    const request = pool
      .request()
      .input('Anio', mssql.Int, parseInt(anio, 10))
      .input('FilaInicio', mssql.Int, desde)
      .input('FilaFin', mssql.Int, hasta)
      .input('codigo', mssql.NVarChar(50), codigo ?? null);

    const result = await request.execute('dbo.MasivoIP2');

    return result.recordset.map((row: Record<string, unknown>) =>
      this.toDomain(row),
    );
  }

  private toDomain(row: Record<string, unknown>): PlantillaPredialRow {
    return {
      row: this.intVal(row.row ?? row.Row),
      codigo: this.intVal(row.codigo ?? row.Codigo),
      nombre: this.strVal(row.nombre ?? row.Nombre),
      direccion: this.strVal(row.direccion ?? row.Direccion),
      anio: this.strVal(row.anio ?? row.Anio),
      fechaLetras: this.strVal(row.fechaLetras ?? row.FechaLetras),
      impuestoPredial: this.numVal(
        row.impuestoPredial ?? row.ImpuestoPredial,
      ),
      classification: this.nullableStrVal(
        row.classification ?? row.Classification,
      ),
      interesAcumulado: this.nullableNumVal(
        row.interesAcumulado ?? row.InteresAcumulado,
      ),
      formularios: this.numVal(row.formularios ?? row.Formularios),
      predios: this.intVal(row.predios ?? row.Predios),
      trim1: this.numVal(row.trim1 ?? row.Trim1),
      trim2: this.numVal(row.trim2 ?? row.Trim2),
      trim3: this.numVal(row.trim3 ?? row.Trim3),
      trim4: this.numVal(row.trim4 ?? row.Trim4),
      i1: this.numVal(row.i1 ?? row.I1),
      i2: this.numVal(row.i2 ?? row.I2),
      i3: this.numVal(row.i3 ?? row.I3),
      i4: this.numVal(row.i4 ?? row.I4),
      ca1: this.numVal(row.ca1 ?? row.CA1),
      ca2: this.numVal(row.ca2 ?? row.CA2),
      ca3: this.numVal(row.ca3 ?? row.CA3),
      ca4: this.numVal(row.ca4 ?? row.CA4),
      t4: this.numVal(row.t4 ?? row.T4),
      impTotal: this.numVal(row.impTotal ?? row.ImpTotal),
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

  private nullableStrVal(v: unknown): string | null {
    if (v === null || v === undefined) return null;
    return String(v);
  }

  private nullableNumVal(v: unknown): number | null {
    if (v === null || v === undefined) return null;
    const n = Number(v);
    return Number.isNaN(n) ? null : n;
  }
}
