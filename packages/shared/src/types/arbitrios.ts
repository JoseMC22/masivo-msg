/**
 * Represents a single row from the Arbitrios stored procedure result set.
 * All fields are optional to accommodate SP mapping flexibility.
 */
export interface IArbitriosRow {
  contribuyenteId?: number;
  codigoTributo?: string;
  nombre?: string;
  domicilio?: string;
  codigoContribuyente?: number;
  /** Identificador del contribuyente */
  contribuyente?: string;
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
  /** Rubro o categoría */
  rubro?: string;
  /** Descripción del rubro */
  rubroDescripcion?: string;
}
