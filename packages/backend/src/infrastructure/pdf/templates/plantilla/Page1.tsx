import React from 'react';
import { View, Text, Image, StyleSheet } from '@react-pdf/renderer';
import fs from 'fs';
import path from 'path';
import type { PlantillaPredialRow } from '../../../../domain/entities/PlantillaPredialRow';

// ── Asset loading ────────────────────────────────────────────────────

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
const firmaStamp = fs.readFileSync(getAssetPath('firma-stamp.jpeg'));

// ── Helpers ──────────────────────────────────────────────────────────

function formatCurrency(n: number): string {
  return `S/. ${n.toFixed(2)}`;
}

// ── Styles ───────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  page: {
    padding: 50,
    paddingBottom: 80, // More bottom padding to make room for footer
    fontSize: 9,
    lineHeight: 1.3,
  },
  // ── Header ──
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
  // ── Date ──
  dateLine: {
    textAlign: 'right',
    fontSize: 10,
    marginBottom: 14,
  },
  // ── Subject ──
  subjectLine: {
    fontWeight: 'bold',
    fontSize: 10,
    marginBottom: 14,
  },
  // ── Addressee ──
  addresseeLabel: {
    fontSize: 9,
    marginBottom: 4,
  },
  addresseeName: {
    fontSize: 9,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  addresseeAddress: {
    fontSize: 9,
    marginBottom: 14,
  },
  // ── Asunto ──
  asuntoLine: {
    fontWeight: 'bold',
    fontSize: 9,
    marginBottom: 12,
  },
  // ── Body paragraphs ──
  bodyParagraph: {
    fontSize: 9,
    textAlign: 'justify',
    marginBottom: 10,
    lineHeight: 1.4,
  },
  // ── Closing ──
  closingLine: {
    fontSize: 9,
    marginBottom: 4,
    marginTop: 8,
  },
  atentamente: {
    fontSize: 10,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 8,
  },
  signatureImage: {
    width: 220,
    height: 110,
    alignSelf: 'center',
    marginBottom: 10,
  },
  // ── Annex ──
  annexTitle: {
    fontWeight: 'bold',
    fontSize: 9,
    marginTop: 10,
    marginBottom: 4,
  },
  annexItem: {
    fontSize: 9,
    marginBottom: 2,
    marginLeft: 16,
  },
  // ── Footer ──
  footer: {
    position: 'absolute',
    bottom: 15,
    left: 50,
    right: 50,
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
});

// ── Component ────────────────────────────────────────────────────────

interface Page1Props {
  data: PlantillaPredialRow;
}

/**
 * Page 1 — Carta Circular
 *
 * Full A4 letter layout with:
 * - Header (municipal logo left + municipal text right)
 * - Date line (fechaLetras, right-aligned)
 * - Subject (CARTA CIRCULAR N° ...)
 * - Addressee block (Señor(a)(es): → nombre → direccion)
 * - Subject line
 * - 4 justified body paragraphs
 * - Closing + signature stamp
 * - Annex with 3 items
 * - Footer
 */
export function Page1({ data }: Page1Props) {
  const anio = data.anio;
  const subject = `CARTA CIRCULAR N° ${data.row}-${anio}-MDS/GGT`;
  
  // Replace English months with Spanish
  const fechaLetrasEs = data.fechaLetras
    .replace(/January/gi, 'Enero')
    .replace(/February/gi, 'Febrero')
    .replace(/March/gi, 'Marzo')
    .replace(/April/gi, 'Abril')
    .replace(/May/gi, 'Mayo')
    .replace(/June/gi, 'Junio')
    .replace(/July/gi, 'Julio')
    .replace(/August/gi, 'Agosto')
    .replace(/September/gi, 'Septiembre')
    .replace(/October/gi, 'Octubre')
    .replace(/November/gi, 'Noviembre')
    .replace(/December/gi, 'Diciembre');

  return (
    <View style={styles.page}>
      {/* ═══════ HEADER ═══════ */}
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
            &ldquo;AÑO DE LA ESPERANZA Y FORTALECIMIENTO DE LA DEMOCRACIA&rdquo;
          </Text>
        </View>
      </View>

      {/* ═══════ DATE ═══════ */}
      <Text style={styles.dateLine}>{fechaLetrasEs}</Text>

      {/* ═══════ SUBJECT ═══════ */}
      <Text style={styles.subjectLine}>{subject}</Text>

      {/* ═══════ ADDRESSEE ═══════ */}
      <Text style={styles.addresseeLabel}>Señor(a)(es):</Text>
      <Text style={styles.addresseeName}>{data.nombre}</Text>
      <Text style={styles.addresseeAddress}>{data.direccion}</Text>

      {/* ═══════ ASUNTO ═══════ */}
      <Text style={styles.asuntoLine}>
        Asunto: DECLARACIÓN JURADA AUTOMATIZADA DE IMPUESTO PREDIAL AÑO FISCAL{' '}
        {anio}
      </Text>

      {/* ═══════ BODY PARAGRAPHS ═══════ */}
      <Text style={styles.bodyParagraph}>
        Por medio de la presente, me dirijo a usted para comunicarle que, de
        acuerdo a lo establecido en el Texto Único Ordenado de la Ley de
        Tributación Municipal, aprobado por Decreto Supremo N° 133-2013-EF y
        normas modificatorias, su representada se encuentra obligada a presentar
        la Declaración Jurada del Impuesto Predial correspondiente al año
        fiscal {anio}.
      </Text>

      <Text style={styles.bodyParagraph}>
        En tal sentido, informo a usted que los plazos para la presentación de
        la Declaración Jurada y pago del Impuesto Predial se rigen por lo
        dispuesto en la Ordenanza N° XX-2026-MDS, debiendo cumplir con dicha
        obligación tributaria dentro de los plazos establecidos en el calendario
        de obligaciones que se adjunta a la presente.
      </Text>

      <Text style={styles.bodyParagraph}>
        Es importante precisar que la presentación oportuna de la Declaración
        Jurada permitirá a su representada evitar el cálculo de intereses
        moratorios y la aplicación de multas por incumplimiento tributario,
        así como acceder a los beneficios tributarios que establezcan las
        disposiciones municipales vigentes para el ejercicio {anio}.
      </Text>

      <Text style={styles.bodyParagraph}>
        Sin otro particular, hago propicia la oportunidad para expresarle las
        muestras de mi especial consideración y estima personal, así como el
        compromiso de esta gestión municipal de brindar un servicio eficiente y
        oportuno a todos los contribuyentes de nuestro distrito.
      </Text>

      {/* ═══════ CLOSING ═══════ */}
      <Text style={styles.closingLine}>Sin otro particular, me despido de usted.</Text>
      <Text style={styles.atentamente}>Atentamente,</Text>
      <Image style={styles.signatureImage} src={firmaStamp} />

      {/* ═══════ ANNEX ═══════ */}
      <Text style={styles.annexTitle}>ANEXO:</Text>
      <Text style={styles.annexItem}>
        1. Liquidación de la deuda del Impuesto Predial.
      </Text>
      <Text style={styles.annexItem}>
        2. Declaración jurada automatizada del Impuesto Predial año {anio}.
      </Text>
      <Text style={styles.annexItem}>
        3. Cuenta bancaria de la entidad.
      </Text>

      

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
