import React from 'react';
import { View, Text, StyleSheet, Image } from '@react-pdf/renderer';
import type { ArbitriosPlantillaRow } from '../../../../domain/entities/ArbitriosPlantillaRow';
import fs from 'fs';
import path from 'path';

// ── Asset loading ────────────────────────────────────────────────────

function getAssetPath(name: string): string {
  const srcPaths = [
    path.resolve(__dirname, '../../assets', name),
    path.resolve(__dirname, '../../../assets', name),
    path.resolve(__dirname, '../../../dist/infrastructure/pdf/assets', name),
  ];
  for (const p of srcPaths) {
    if (fs.existsSync(p)) return p;
  }
  return srcPaths[0];
}

// Load images as raw Buffers for @react-pdf Image component
const logoHeader = fs.readFileSync(getAssetPath('logo2.png'));
const camionHeader = fs.readFileSync(getAssetPath('camion.png'));
const brandFooter = fs.readFileSync(getAssetPath('brand2.png'));

// ── Helpers ──────────────────────────────────────────────────────────

function formatCurrency(n: number): string {
  return `S/. ${n.toFixed(2)}`;
}

// ── Styles ───────────────────────────────────────────────────────────

const TABLE_HEADER_BG = '#D9E2F3';

const styles = StyleSheet.create({
  page: {
    flex: 1,
    fontFamily: 'Helvetica',
    fontSize: 9,
    lineHeight: 1.3,
  },
  content: {
    flex: 1,
    paddingHorizontal: 40,
    paddingTop: 40,
  },
  // ── Header ──
  headerRow: {
    flexDirection: 'row',
    marginBottom: 8,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLogoLeft: {
    width: 90,
    height: 70,
  },
  headerLogoRight: {
    width: 100,
    height: 70,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  headerTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 8,
    textAlign: 'center',
    marginTop: 2,
  },
  headerLine: {
    fontSize: 7,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 2,
  },
  // ── Divider ──
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#000',
    marginBottom: 10,
  },
  // ── Title ──
  title: {
    fontWeight: 'bold',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 4,
    marginTop: 4,
  },
  subtitle: {
    fontSize: 9,
    textAlign: 'center',
    marginBottom: 10,
    fontWeight: 'bold',
  },
  // ── Date ──
  dateLine: {
    textAlign: 'right',
    fontSize: 9,
    marginBottom: 12,
  },
  // ── Taxpayer info ──
  infoRow: {
    flexDirection: 'row',
    marginBottom: 3,
    fontSize: 9,
  },
  infoLabel: {
    width: 90,
    fontWeight: 'bold',
  },
  infoValue: {
    flex: 1,
  },
  // ── Single Table ──
  table: {
    marginTop: 14,
    marginBottom: 4,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    borderLeftWidth: 1,
    borderLeftColor: '#000',
    backgroundColor: TABLE_HEADER_BG,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#000',
    borderLeftWidth: 1,
    borderLeftColor: '#000',
  },
  cell: {
    borderRightWidth: 1,
    borderRightColor: '#000',
    paddingVertical: 6,
    paddingHorizontal: 4,
    fontSize: 9,
    textAlign: 'center',
  },
  headerCell: {
    borderRightWidth: 1,
    borderRightColor: '#000',
    paddingVertical: 7,
    paddingHorizontal: 4,
    fontSize: 9,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  colAnio: { width: '8%' },
  colPagoMensual: { width: '38%' },
  colPredios: { width: '17%' },
  colImpuesto: { width: '17%' },
  colDeuda: { width: '20%' },
  cellRight: {
    textAlign: 'right',
    paddingRight: 8,
  },
  // ── Footer (full page width — no horizontal padding) ──
  footer: {
    width: '100%',
    alignItems: 'center',
    marginTop: 12,
  },
  footerDivider: {
    width: '100%',
    height: 1,
    backgroundColor: '#000',
    marginBottom: 6,
  },
  footerImage: {
    width: '100%',
    height: 230,
    objectFit: 'contain',
  },
});

// ── Component ────────────────────────────────────────────────────────

interface ArbitriosPlantillaProps {
  data: ArbitriosPlantillaRow;
}

/**
 * Single A4 page for Arbitrios — Liquidación de Arbitrios Municipales.
 *
 * Layout:
 * - Header with logo2 (left) + camion (right)
 * - Title: LIQUIDACION DE ARBITRIOS MUNICIPALES {anio}
 * - Subtitle: TUO LEY DE TRIBUTACION MUNICIPAL D.S 156-204-EF
 * - Date
 * - Taxpayer info (codigo, nombre, direccion, DNI/RUC)
 * - Single table: AÑO | PAGO MENSUAL POR PREDIO | N° DE PREDIOS | IMPUESTO | DEUDA
 * - Footer with brand2 image at page bottom, full A4 width
 */
export function ArbitriosPlantillaTemplate({ data }: ArbitriosPlantillaProps) {
  const anio = data.anio;

  return (
    <View style={styles.page}>
      <View style={styles.content}>
        {/* ═══════ HEADER ═══════ */}
        <View style={styles.headerRow}>
          <Image style={styles.headerLogoLeft} src={logoHeader} />
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>
              MUNICIPALIDAD DISTRITAL DE SALAS
            </Text>
            <Text style={styles.headerSubtitle}>
              CREADA POR LEY N° 5030 — FUNDADA EL 11-02-1925
            </Text>
            <Text style={styles.headerLine}>
              &ldquo;AÑO DE LA ESPERANZA Y FORTALECIMIENTO DE LA DEMOCRACIA&rdquo;
            </Text>
          </View>
          <Image style={styles.headerLogoRight} src={camionHeader} />
        </View>

        <View style={styles.divider} />

        {/* ═══════ TITLE ═══════ */}
        <Text style={styles.title}>GERENCIA DE GESTION TRIBUTARIA</Text>
        <Text style={styles.title}>LIQUIDACION DE ARBITRIOS MUNICIPALES {anio}</Text>
        <Text style={styles.subtitle}>
          TUO LEY DE TRIBUTACION MUNICIPAL D.S 156-204-EF
        </Text>

        {/* ═══════ DATE ═══════ */}
        <Text style={styles.dateLine}>{data.fechaActual}</Text>

        {/* ═══════ TAXPAYER INFO ═══════ */}
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Código:</Text>
          <Text style={styles.infoValue}>{data.codigo}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Contribuyente:</Text>
          <Text style={styles.infoValue}>{data.nombre}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Dirección:</Text>
          <Text style={styles.infoValue}>{data.direccion}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>DNI / RUC:</Text>
          <Text style={styles.infoValue}>{data.dniRuc || '—'}</Text>
        </View>

        {/* ═══════ TABLE ═══════ */}
        <View style={styles.table}>
          {/* Header */}
          <View style={styles.tableHeaderRow}>
            <Text style={[styles.headerCell, styles.colAnio]}>AÑO</Text>
            <Text style={[styles.headerCell, styles.colPagoMensual]}>
              PAGO MENSUAL POR PREDIO
            </Text>
            <Text style={[styles.headerCell, styles.colPredios]}>
              N° DE PREDIOS
            </Text>
            <Text style={[styles.headerCell, styles.colImpuesto]}>
              IMPUESTO
            </Text>
            <Text style={[styles.headerCell, styles.colDeuda]}>
              DEUDA
            </Text>
          </View>

          {/* Data row */}
          <View style={styles.tableRow}>
            <Text style={[styles.cell, styles.colAnio]}>{anio}</Text>
            <Text style={[styles.cell, styles.colPagoMensual]}>
              S/. 2.00 (ARBITRIOS MUNICIPALES)
            </Text>
            <Text style={[styles.cell, styles.colPredios]}>
              {data.cantidadPredios}
            </Text>
            <Text style={[styles.cell, styles.colImpuesto, styles.cellRight]}>
              {formatCurrency(data.impuesto)}
            </Text>
            <Text style={[styles.cell, styles.colDeuda, styles.cellRight]}>
              {formatCurrency(data.impuesto)}
            </Text>
          </View>
        </View>
      </View>

      {/* ═══════ FOOTER ═══════ */}
      <View style={styles.footer}>
        {/* <View style={styles.footerDivider} /> */}
        <Image style={styles.footerImage} src={brandFooter} />
      </View>
    </View>
  );
}
