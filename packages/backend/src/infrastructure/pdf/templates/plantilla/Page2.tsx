import React from 'react';
import { View, Text, StyleSheet, Image } from '@react-pdf/renderer';
import type { PlantillaPredialRow } from '../../../../domain/entities/PlantillaPredialRow';
import fs from 'fs';
import path from 'path';

// ── Asset loading (same as Page1.tsx)
function getAssetPath(name: string): string {
  const srcPath1 = path.resolve(
    __dirname,
    '../../assets',
    name,
  );
  const srcPath2 = path.resolve(
    __dirname,
    '../../../assets',
    name,
  );
  const distPath = path.resolve(
    __dirname,
    '../../../dist/infrastructure/pdf/assets',
    name,
  );
  if (fs.existsSync(srcPath1)) return srcPath1;
  if (fs.existsSync(srcPath2)) return srcPath2;
  return distPath;
}
const logoMunicipal = fs.readFileSync(getAssetPath('logo-municipal.png'));

// ── Helpers ──────────────────────────────────────────────────────────

function formatCurrency(n: number): string {
  return `S/. ${n.toFixed(2)}`;
}

// ── Styles ───────────────────────────────────────────────────────────

const CUOTA_HEADER_BG = '#8FEE8F';
const CALENDAR_HEADER_BG = '#AEEEEE';

const styles = StyleSheet.create({
  page: {
    padding: 50, // Same as Page1 for header consistency
    paddingBottom: 80, // More bottom padding to make room for footer
    fontSize: 9,
    lineHeight: 1.3,
  },
  // ── Header (same as Page1) ──
  headerRow: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'center',
  },
  headerLogo: {
    width: 80,
    height: 60,
    marginRight: 2,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerLine1: {
    fontSize: 11,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  headerLine2: {
    fontSize: 8,
    textAlign: 'center',
    marginTop: 2,
  },
  headerLine3: {
    fontSize: 8,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 2,
  },
  // ── Department ──
  departmentLine: {
    fontWeight: 'bold',
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 4,
    marginTop: 10, // Add space after header
  },
  // ── Title ──
  title: {
    fontWeight: 'bold',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 10,
    marginTop: 0,
  },
  // ── Taxpayer header ──
  taxpayerHeader: {
    fontSize: 9,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  // ── Code/Name/Address block ──
  infoBlock: {
    fontSize: 9,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  // ── Summary lines ──
  summaryRow: {
    flexDirection: 'row',
    marginBottom: 4,
    fontSize: 9,
  },
  summaryLabel: {
    width: 140,
    fontWeight: 'bold',
  },
  summaryValue: {
    flex: 1,
  },
  // ── Table shared ──
  table: {
    marginTop: 8,
    marginBottom: 10,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    borderLeftWidth: 1,
    borderLeftColor: '#000',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    borderLeftWidth: 1,
    borderLeftColor: '#000',
  },
  cell: {
    borderRightWidth: 1,
    borderRightColor: '#000',
    paddingVertical: 4,
    paddingHorizontal: 4,
    fontSize: 8,
    textAlign: 'center',
  },
  headerCell: {
    borderRightWidth: 1,
    borderRightColor: '#000',
    paddingVertical: 5,
    paddingHorizontal: 4,
    fontSize: 8,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  // ── Cuotas Table ──
  cuotasHeader: {
    backgroundColor: CUOTA_HEADER_BG,
  },
  colCuota: { width: '10%' },
  colFecha: { width: '18%' },
  colInsoluto: { width: '17%' },
  colInteres: { width: '15%' },
  colFormularios: { width: '20%' },
  colTotal: { width: '20%' },
  cellLeft: {
    textAlign: 'left',
    paddingLeft: 6,
  },
  cellRight: {
    textAlign: 'right',
    paddingRight: 6,
  },
  totalRow: {
    fontWeight: 'bold',
  },
  // ── Calendar Table ──
  calendarHeader: {
    backgroundColor: CALENDAR_HEADER_BG,
  },
  colCalendarCuota: { width: '50%' },
  colCalendarFecha: { width: '50%' },
  // ── Bank info ──
  bankSection: {
    marginTop: 12,
  },
  bankTitle: {
    fontWeight: 'bold',
    fontSize: 9,
    textAlign: 'center',
    marginBottom: 2,
  },
  bankSubtitle: {
    fontSize: 8,
    textAlign: 'center',
    marginBottom: 6,
  },
  bankLine: {
    fontSize: 9,
    marginBottom: 2,
  },
  bankAccountLabel: {
    fontWeight: 'bold',
    fontSize: 9,
    marginTop: 4,
    marginBottom: 1,
  },
  bankAccountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
    marginBottom: 2,
  },
  bankAccountDetail: {
    fontSize: 9,
  },
  bankAccountNumberRight: {
    fontSize: 9,
    marginLeft: 12,
  },
  bankAccountNumber: {
    fontSize: 9,
    marginBottom: 2,
    marginLeft: 12,
  },
  phoneLine: {
    fontSize: 9,
    fontWeight: 'bold',
    marginTop: 4,
  },
  // ── Footer ──
  footer: {
    position: 'absolute',
    bottom: 15,
    left: 40,
    right: 40,
    textAlign: 'center',
    fontSize: 7,
    color: '#444',
  },
  footerLine: {
    marginBottom: 1,
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#000',
    marginBottom: 8,
  },
  // ── Payment instructions ──
  paymentInstructions: {
    fontSize: 9,
    textAlign: 'left',
    marginTop: 6,
    marginBottom: 6,
  },
});

// ── Component ────────────────────────────────────────────────────────

interface Page2Props {
  data: PlantillaPredialRow;
}

/**
 * Page 2 — Declaración Jurada / Liquidación
 *
 * Full A4 liquidation layout with:
 * - Taxpayer header info
 * - Title, code/name, address
 * - Summary lines (Impuesto Predial, Formularios)
 * - Cuotas payment table (6 columns, green header)
 * - Calendar table (2 columns, blue header)
 * - Bank information
 * - Footer
 */
export function Page2({ data }: Page2Props) {
  const anio = data.anio;

  return (
    <View style={styles.page}>
      {/* ═══════ HEADER (same as Page1) ═══════ */}
      <View style={styles.headerRow}>
        <Image style={styles.headerLogo} src={logoMunicipal} />
        <View style={styles.headerTextContainer}>
          <Text style={styles.headerLine1}>
            MUNICIPALIDAD DISTRITAL DE SALAS
          </Text>
          <Text style={styles.headerLine2}>
            CREADA POR LEY N° 5030 — FUNDADA EL 11-02-1925
          </Text>
          <Text style={styles.headerLine3}>
            "AÑO DE LA RECUPERACIÓN Y CONSOLIDACIÓN DE LA ECONOMÍA PERUANA"
          </Text>
        </View>
      </View>

      {/* ═══════ DEPARTMENT LINE (GERENCIA) ═══════ */}
      <Text style={styles.departmentLine}>
        GERENCIA DE GESTIÓN TRIBUTARIA
      </Text>

      {/* ═══════ TITLE ═══════ */}
      <Text style={styles.title}>IMPUESTO PREDIAL AÑO {anio}</Text>

      {/* ═══════ TAXPAYER INFO ═══════ */}
      <Text style={styles.infoBlock}>
        Contribuyente: {data.nombre}
      </Text>
      <Text style={styles.infoBlock}>
        Dirección: {data.direccion}
      </Text>
      <Text style={styles.infoBlock}>
        Código: {data.codigo}
      </Text>

      {/* ═══════ SUMMARY ═══════ */}
      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>IMPUESTO PREDIAL:</Text>
        <Text style={styles.summaryValue}>
          {formatCurrency(data.impTotal)}
        </Text>
      </View>
      <View style={styles.summaryRow}>
        <Text style={styles.summaryLabel}>FORMULARIOS:</Text>
        <Text style={styles.summaryValue}>
          {formatCurrency(data.formularios)}
        </Text>
      </View>

      {/* ═══════ CUOTAS TABLE ═══════ */}
      <View style={styles.table}>
        {/* Header row */}
        <View style={[styles.tableHeaderRow, styles.cuotasHeader]}>
          <Text style={[styles.headerCell, styles.colCuota]}>CUOTAS</Text>
          <Text style={[styles.headerCell, styles.colFecha]}>
            FECHA DE PAGOS
          </Text>
          <Text style={[styles.headerCell, styles.colInsoluto]}>
            INSOLUTO
          </Text>
          <Text style={[styles.headerCell, styles.colInteres]}>
            INTERES
          </Text>
          <Text style={[styles.headerCell, styles.colFormularios]}>
            FORMULARIOS
          </Text>
          <Text style={[styles.headerCell, styles.colTotal]}>TOTAL</Text>
        </View>

        {/* Row I */}
        <View style={styles.tableRow}>
          <Text style={[styles.cell, styles.colCuota]}>I</Text>
          <Text style={[styles.cell, styles.colFecha]}>28-Feb</Text>
          <Text style={[styles.cell, styles.colInsoluto, styles.cellRight]}>
            {formatCurrency(data.trim1)}
          </Text>
          <Text style={[styles.cell, styles.colInteres, styles.cellRight]}>
            {formatCurrency(data.i1)}
          </Text>
          <Text style={[styles.cell, styles.colFormularios, styles.cellRight]}>
            —
          </Text>
          <Text style={[styles.cell, styles.colTotal, styles.cellRight]}>
            {formatCurrency(data.ca1)}
          </Text>
        </View>

        {/* Row II */}
        <View style={styles.tableRow}>
          <Text style={[styles.cell, styles.colCuota]}>II</Text>
          <Text style={[styles.cell, styles.colFecha]}>31-May</Text>
          <Text style={[styles.cell, styles.colInsoluto, styles.cellRight]}>
            {formatCurrency(data.trim2)}
          </Text>
          <Text style={[styles.cell, styles.colInteres, styles.cellRight]}>
            {formatCurrency(data.i2)}
          </Text>
          <Text style={[styles.cell, styles.colFormularios, styles.cellRight]}>
            —
          </Text>
          <Text style={[styles.cell, styles.colTotal, styles.cellRight]}>
            {formatCurrency(data.ca2)}
          </Text>
        </View>

        {/* Row III */}
        <View style={styles.tableRow}>
          <Text style={[styles.cell, styles.colCuota]}>III</Text>
          <Text style={[styles.cell, styles.colFecha]}>31-Ago</Text>
          <Text style={[styles.cell, styles.colInsoluto, styles.cellRight]}>
            {formatCurrency(data.trim3)}
          </Text>
          <Text style={[styles.cell, styles.colInteres, styles.cellRight]}>
            {formatCurrency(data.i3)}
          </Text>
          <Text style={[styles.cell, styles.colFormularios, styles.cellRight]}>
            —
          </Text>
          <Text style={[styles.cell, styles.colTotal, styles.cellRight]}>
            {formatCurrency(data.ca3)}
          </Text>
        </View>

        {/* Row IV */}
        <View style={styles.tableRow}>
          <Text style={[styles.cell, styles.colCuota]}>IV</Text>
          <Text style={[styles.cell, styles.colFecha]}>30-Nov</Text>
          <Text style={[styles.cell, styles.colInsoluto, styles.cellRight]}>
            {formatCurrency(data.trim4)}
          </Text>
          <Text style={[styles.cell, styles.colInteres, styles.cellRight]}>
            {formatCurrency(data.i4)}
          </Text>
          <Text style={[styles.cell, styles.colFormularios, styles.cellRight]}>
            {formatCurrency(data.formularios)}
          </Text>
          <Text style={[styles.cell, styles.colTotal, styles.cellRight]}>
            {formatCurrency(data.t4)}
          </Text>
        </View>

        {/* Total row */}
        <View style={[styles.tableRow, styles.totalRow]}>
          <Text
            style={[
              styles.cell,
              styles.colCuota,
              { borderRightWidth: 0 },
            ]}
          >
            {' '}
          </Text>
          <Text
            style={[
              styles.cell,
              styles.colFecha,
              { borderRightWidth: 0 },
            ]}
          >
            {' '}
          </Text>
          <Text
            style={[
              styles.cell,
              styles.colInsoluto,
              { borderRightWidth: 0 },
            ]}
          />
          <Text
            style={[
              styles.cell,
              styles.colInteres,
              { borderRightWidth: 0 },
            ]}
          >
            {' '}
          </Text>
          <Text style={[styles.cell, styles.colFormularios, styles.cellRight]}>
            TOTAL S/.
          </Text>
          <Text style={[styles.cell, styles.colTotal, styles.cellRight]}>
            {formatCurrency(data.impTotal)}
          </Text>
        </View>
      </View>

      {/* ═══════ CALENDAR TABLE ═══════ */}
      <View style={styles.table}>
        {/* Header row */}
        <View style={[styles.tableHeaderRow, styles.calendarHeader]}>
          <Text style={[styles.headerCell, styles.colCalendarCuota]}>
            CUOTAS
          </Text>
          <Text
            style={[
              styles.headerCell,
              styles.colCalendarFecha,
            ]}
          >
            FECHA DE VENCIMIENTO
          </Text>
        </View>

        {/* Row 1 */}
        <View style={styles.tableRow}>
          <Text style={[styles.cell, styles.colCalendarCuota, styles.cellLeft]}>
            1era Cuota o Pago Total
          </Text>
          <Text
            style={[styles.cell, styles.colCalendarFecha, styles.cellLeft]}
          >
            28 de Febrero del {anio}
          </Text>
        </View>

        {/* Row 2 */}
        <View style={styles.tableRow}>
          <Text style={[styles.cell, styles.colCalendarCuota, styles.cellLeft]}>
            2da Cuota o Pago Total
          </Text>
          <Text
            style={[styles.cell, styles.colCalendarFecha, styles.cellLeft]}
          >
            31 de Mayo del {anio}
          </Text>
        </View>

        {/* Row 3 */}
        <View style={styles.tableRow}>
          <Text style={[styles.cell, styles.colCalendarCuota, styles.cellLeft]}>
            3era Cuota o Pago Total
          </Text>
          <Text
            style={[styles.cell, styles.colCalendarFecha, styles.cellLeft]}
          >
            31 de Agosto del {anio}
          </Text>
        </View>

        {/* Row 4 */}
        <View style={styles.tableRow}>
          <Text style={[styles.cell, styles.colCalendarCuota, styles.cellLeft]}>
            4ta Cuota o Pago Total
          </Text>
          <Text
            style={[styles.cell, styles.colCalendarFecha, styles.cellLeft]}
          >
            30 de Noviembre del {anio}
          </Text>
        </View>
      </View>

      {/* ═══════ PAYMENT INSTRUCTIONS ═══════ */}
      <Text style={styles.paymentInstructions}>
        Para el efecto, podrá efectuar sus pagos vía transferencia bancaria o
        depósito bancario.
      </Text>

      {/* ═══════ BANK INFO ═══════ */}
      <View style={styles.bankSection}>
        <Text style={styles.bankTitle}>BANCO DE LA NACIÓN</Text>
        <Text style={styles.bankSubtitle}>
          Titular: MUNICIPALIDAD DISTRITAL DE SALAS RUC: 20189111321
        </Text>

        <Text style={styles.bankAccountLabel}>Cuenta Interbancaria</Text>
        
        <View style={styles.bankAccountRow}>
          <Text style={styles.bankAccountDetail}>Predial, Intereses y Alcabalas</Text>
          <Text style={styles.bankAccountNumberRight}>
            : Cuenta 018 601 000601170116 53
          </Text>
        </View>
        
        <View style={styles.bankAccountRow}>
          <Text style={styles.bankAccountDetail}>Formularios</Text>
          <Text style={styles.bankAccountNumberRight}>
            : Cuenta 00 601 170116
          </Text>
        </View>

        <Text style={styles.bankAccountLabel}>Cuenta Corriente</Text>
        
        <View style={styles.bankAccountRow}>
          <Text style={styles.bankAccountDetail}>Predial, Intereses y Alcabalas</Text>
          <Text style={styles.bankAccountNumberRight}>
            : Cuenta 018 601 000601130963 57
          </Text>
        </View>
        
        <View style={styles.bankAccountRow}>
          <Text style={styles.bankAccountDetail}>Formularios</Text>
          <Text style={styles.bankAccountNumberRight}>
            : Cuenta 00 601 130963
          </Text>
        </View>

        <Text style={styles.paymentInstructions}>
          Una vez efectuado su depósito, por favor, sírvase dar conocimiento a efectos de registrar sus pagos
          y emitir el recibo correspondiente, comunicándose a los siguientes números telefónicos:
        </Text>

        <Text style={styles.phoneLine}>
          Celular: 975 654 544 Teléfono Fijo: 056 406292
        </Text>
      </View>

      

      {/* ═══════ FOOTER ═══════ */}
      <View style={styles.footer}>
        {/* ═══════ DIVIDER ABOVE FOOTER ═══════ */}
      <View style={styles.divider}></View>
        <Text style={styles.footerLine}>
          Esquina Calle Municipalidad N° 102 — Distrito de Salas — Guadalupe —
          Provincia y Departamento de Ica
        </Text>
        <Text style={styles.footerLine}>
          Pág. Web: https://www.gob.pe/munisalas-ica | Central Teléf.: 056-506531
        </Text>
      </View>
    </View>
  );
}
