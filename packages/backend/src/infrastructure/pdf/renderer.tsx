import React from 'react';
import { Document, Page, renderToStream, StyleSheet } from '@react-pdf/renderer';
import type { PredialRow } from '../../domain/entities/PredialRow';
import type { ArbitriosRow } from '../../domain/entities/ArbitriosRow';
import type { ArbitriosPlantillaRow } from '../../domain/entities/ArbitriosPlantillaRow';
import type { PlantillaPredialRow } from '../../domain/entities/PlantillaPredialRow';
import { Cara1 } from './templates/predial/Cara1';
import { Cara2 } from './templates/predial/Cara2';
import { ArbitriosTemplate } from './templates/arbitrios/Template';
import { ArbitriosPlantillaTemplate } from './templates/arbitrios-plantilla/ArbitriosPlantilla';
import { Page1 } from './templates/plantilla/Page1';
import { Page2 } from './templates/plantilla/Page2';

const pageStyles = StyleSheet.create({
  a4: {
    padding: 40,
    fontSize: 10,
  },
  a5: {
    padding: 30,
    fontSize: 9,
  },
  plantilla: {
    // Page1/Page2 have their own internal padding — keep Page wrapper minimal
  },
});

/**
 * Convert a @react-pdf ReadableStream to a Buffer.
 * Works across all @react-pdf/renderer v3.x versions.
 */
async function streamToBuffer(
  stream: NodeJS.ReadableStream,
): Promise<Buffer> {
  return new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];
    stream.on('data', (chunk: Buffer) => chunks.push(chunk));
    stream.on('end', () => resolve(Buffer.concat(chunks)));
    stream.on('error', (err: Error) => reject(err));
  });
}

/**
 * PDF rendering engine.
 *
 * - `renderPredialRange`: renders two A4 pages per taxpayer (Cara1 + Cara2).
 * - `renderArbitriosRange`: renders one A5 page per taxpayer.
 * - `renderPlantillaPredialRange`: renders two A4 pages per taxpayer (Carta Circular + Declaración Jurada).
 *
 * Empty ranges produce an empty buffer (the callers handle zero-length jobs).
 */
export class PdfRenderer {
  async renderPredialRange(rows: PredialRow[]): Promise<Buffer> {
    if (rows.length === 0) {
      return Buffer.alloc(0);
    }

    const pages = rows.flatMap((row) => [
      <Page
        key={`${row.codigoContribuyente}-c1`}
        size="A4"
        style={pageStyles.a4}
      >
        <Cara1 data={row} />
      </Page>,
      <Page
        key={`${row.codigoContribuyente}-c2`}
        size="A4"
        style={pageStyles.a4}
      >
        <Cara2 data={row} />
      </Page>,
    ]);

    const doc = <Document>{pages}</Document>;
    const stream = await renderToStream(doc);
    return streamToBuffer(stream);
  }

  async renderArbitriosRange(rows: ArbitriosRow[]): Promise<Buffer> {
    if (rows.length === 0) {
      return Buffer.alloc(0);
    }

    const pages = rows.map((row) => (
      <Page
        key={row.codigoContribuyente}
        size="A5"
        style={pageStyles.a5}
      >
        <ArbitriosTemplate data={row} />
      </Page>
    ));

    const doc = <Document>{pages}</Document>;
    const stream = await renderToStream(doc);
    return streamToBuffer(stream);
  }

  async renderArbitriosPlantillaRange(rows: ArbitriosPlantillaRow[]): Promise<Buffer> {
    if (rows.length === 0) {
      return Buffer.alloc(0);
    }

    const pages = rows.map((row) => (
      <Page
        key={row.codigo}
        size="A4"
        style={pageStyles.plantilla}
      >
        <ArbitriosPlantillaTemplate data={row} />
      </Page>
    ));

    const doc = <Document>{pages}</Document>;
    const stream = await renderToStream(doc);
    return streamToBuffer(stream);
  }

  async renderPlantillaPredialRange(rows: PlantillaPredialRow[]): Promise<Buffer> {
    if (rows.length === 0) {
      return Buffer.alloc(0);
    }

    const pages = rows.flatMap((row) => [
      <Page
        key={`${row.codigo}-pp1`}
        size="A4"
        style={pageStyles.plantilla}
      >
        <Page1 data={row} />
      </Page>,
      <Page
        key={`${row.codigo}-pp2`}
        size="A4"
        style={pageStyles.plantilla}
      >
        <Page2 data={row} />
      </Page>,
    ]);

    const doc = <Document>{pages}</Document>;
    const stream = await renderToStream(doc);
    return streamToBuffer(stream);
  }
}
