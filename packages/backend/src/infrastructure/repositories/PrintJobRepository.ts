import mssql from 'mssql';
import { getPool } from '../db/connection';
import type {
  IPrintJobRepository,
  CreatePrintJobInput,
  AddPrintJobItemInput,
} from '../../domain/repositories/IPrintJobRepository';
import type { IPrintJob, PrintJobStatus } from '@masivo-msg/shared';

/**
 * Infrastructure-level repository for PrintJob / PrintJobItem CRUD.
 * Uses direct SQL queries (no stored procedures).
 */
export class PrintJobRepository implements IPrintJobRepository {
  async create(input: CreatePrintJobInput): Promise<IPrintJob> {
    const pool = await getPool();
    const result = await pool
      .request()
      .input('userId', input.userId)
      .input('tipoImpuesto', input.tipoImpuesto)
      .input('desde', input.desde)
      .input('hasta', input.hasta)
      .query(`
        INSERT INTO PrintJob (UserId, TipoImpuesto, Desde, Hasta, Estado)
        OUTPUT INSERTED.*
        VALUES (@userId, @tipoImpuesto, @desde, @hasta, 'PENDING')
      `);

    return this.mapToPrintJob(result.recordset[0]);
  }

  async updateStatus(
    id: number,
    estado: string,
    cantidad?: number,
    errores?: number,
  ): Promise<void> {
    const pool = await getPool();
    const request = pool.request().input('id', id).input('estado', estado);

    const setClauses: string[] = ['Estado = @estado'];

    if (cantidad !== undefined) {
      request.input('cantidad', cantidad);
      setClauses.push('Cantidad = @cantidad');
    }
    if (errores !== undefined) {
      request.input('errores', errores);
      setClauses.push('Errores = @errores');
    }
    if (estado === 'COMPLETED' || estado === 'FAILED') {
      setClauses.push('CompletedAt = GETDATE()');
    }

    const sql = `UPDATE PrintJob SET ${setClauses.join(', ')} WHERE Id = @id`;
    await request.query(sql);
  }

  async addItem(input: AddPrintJobItemInput): Promise<void> {
    const pool = await getPool();
    await pool
      .request()
      .input('printJobId', input.printJobId)
      .input('codigoContribuyente', mssql.NVarChar(50), input.codigoContribuyente)
      .input('estado', input.estado || 'PENDING')
      .input('errorMessage', input.errorMessage ?? null)
      .query(`
        INSERT INTO PrintJobItem (PrintJobId, CodigoContribuyente, Estado, ErrorMessage)
        VALUES (@printJobId, @codigoContribuyente, @estado, @errorMessage)
      `);
  }

  async getHistory(page = 1, limit = 20): Promise<IPrintJob[]> {
    const pool = await getPool();
    const offset = (page - 1) * limit;

    const result = await pool
      .request()
      .input('limit', limit)
      .input('offset', offset)
      .query(`
        SELECT *
        FROM PrintJob
        ORDER BY CreatedAt DESC
        OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
      `);

    return result.recordset.map((row) => this.mapToPrintJob(row));
  }

  private mapToPrintJob(row: Record<string, unknown>): IPrintJob {
    return {
      id: this.intVal(row.Id ?? row.id),
      userId: this.intVal(row.UserId ?? row.userId),
      tipoImpuesto: this.strVal(row.TipoImpuesto ?? row.tipoImpuesto) as
        | 'PREDIAL'
        | 'ARBITRIOS'
        | 'PLANTILLA_PREDIAL',
      desde: this.intVal(row.Desde ?? row.desde),
      hasta: this.intVal(row.Hasta ?? row.hasta),
      cantidad: this.intVal(row.Cantidad ?? row.cantidad),
      errores: this.intVal(row.Errores ?? row.errores),
      estado: this.strVal(row.Estado ?? row.estado) as PrintJobStatus,
      createdAt: new Date(this.strVal(row.CreatedAt ?? row.createdAt)),
      completedAt: row.CompletedAt ?? row.completedAt
        ? new Date(this.strVal(row.CompletedAt ?? row.completedAt))
        : null,
    };
  }

  private intVal(v: unknown): number {
    const n = Number(v);
    return Number.isNaN(n) ? 0 : n;
  }

  private strVal(v: unknown): string {
    if (v === null || v === undefined) return '';
    return String(v);
  }
}
