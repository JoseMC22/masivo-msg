/**
 * Domain entity representing a Predial taxpayer record.
 * All fields are required — this is the canonical domain form
 * after successful SP-to-domain mapping by the repository layer.
 */
export interface PredialRow {
  contribuyenteId: number;
  codigoContribuyente: number;
  nombre: string;
  domicilio: string;
  partidaInmobiliaria: string;
  claveCatastral: string;
  ubicacion: string;
  ejercicio: number;
  baseImponible: number;
  alicuota: number;
  total: number;
  estado: string;
  periodo: string;
  vencimiento: string;
}
