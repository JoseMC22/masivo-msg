/**
 * Domain entity representing an Arbitrios taxpayer record.
 * All fields are required — this is the canonical domain form
 * after successful SP-to-domain mapping by the repository layer.
 */
export interface ArbitriosRow {
  contribuyenteId: number;
  codigoContribuyente: number;
  nombre: string;
  domicilio: string;
  ejercicio: number;
  baseImponible: number;
  alicuota: number;
  total: number;
  estado: string;
  periodo: string;
  vencimiento: string;
  rubro: string;
  rubroDescripcion: string;
}
