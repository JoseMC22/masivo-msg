/**
 * Represents a single row from the Predial stored procedure result set.
 * All fields are optional to accommodate SP mapping flexibility.
 */
export interface IPredialRow {
  contribuyenteId?: number;
  codigoTributo?: string;
  nombre?: string;
  domicilio?: string;
  partida?: string;
  codigoContribuyente?: number;
  /** Identificador del contribuyente */
  contribuyente?: string;
  /** Número de partida inmobiliaria */
  partidaInmobiliaria?: string;
  /** Clave catastral */
  claveCatastral?: string;
  /** Ubicación del inmueble */
  ubicacion?: string;
  /** Año fiscal */
  ejercicio?: number;
  /** Base imponible */
  baseImponible?: number;
  /** Alícuota aplicada */
  alicuota?: number;
  /** Total del impuesto */
  total?: number;
  /** Estado del tributo */
  estado?: string;
  /** Período de pago */
  periodo?: string;
  /** Fecha de vencimiento */
  vencimiento?: string;
}
