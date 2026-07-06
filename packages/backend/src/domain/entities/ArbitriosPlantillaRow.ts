/**
 * Domain entity representing an Arbitrios plantilla taxpayer record
 * from the ImpresionReportes SP. All fields are required unless marked nullable.
 */
export interface ArbitriosPlantillaRow {
  codigo: string;
  nombre: string;
  direccion: string;
  dniRuc: string;
  fechaActual: string;
  cantidadPredios: number;

  // 4 cuotas
  monto1: number;
  pago1: number;
  fechaPago1: string;
  vencimiento1: string;

  monto2: number;
  pago2: number;
  fechaPago2: string;
  vencimiento2: string;

  monto3: number;
  pago3: number;
  fechaPago3: string;
  vencimiento3: string;

  monto4: number;
  pago4: number;
  fechaPago4: string;
  vencimiento4: string;

  impuesto: number;
  anio: string;
}
