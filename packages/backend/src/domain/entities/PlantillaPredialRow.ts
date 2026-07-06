/**
 * Domain entity representing a Plantilla Predial taxpayer record
 * from dbo.MasivoIP2. All fields are required unless marked nullable.
 */
export interface PlantillaPredialRow {
  row: number;
  codigo: number;
  nombre: string;
  direccion: string;
  anio: string;
  fechaLetras: string;
  impuestoPredial: number;
  classification: string | null;
  interesAcumulado: number | null;
  formularios: number;
  predios: number;
  trim1: number;
  trim2: number;
  trim3: number;
  trim4: number;
  i1: number;
  i2: number;
  i3: number;
  i4: number;
  ca1: number;
  ca2: number;
  ca3: number;
  ca4: number;
  t4: number;
  impTotal: number;
}
