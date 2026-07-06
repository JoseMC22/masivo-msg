import React from 'react';
import { Document, Page, StyleSheet } from '@react-pdf/renderer';

/** A4 dimensions in points (1 pt = 1/72 inch). */
const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;

const styles = StyleSheet.create({
  page: {
    width: A4_WIDTH,
    height: A4_HEIGHT,
    padding: 40,
    fontSize: 10,
    lineHeight: 1.4,
  },
});

interface A4LayoutProps {
  children: React.ReactNode;
}

/**
 * A4 base layout wrapper.
 * Renders a single-page Document with A4 dimensions.
 * Use as the root when building a multi-page PDF:
 * wrap each page's content in a Page element with this layout's styles.
 */
export function A4Layout({ children }: A4LayoutProps) {
  return (
    <Document>
      <Page size={{ width: A4_WIDTH, height: A4_HEIGHT }} style={styles.page}>
        {children}
      </Page>
    </Document>
  );
}

export { styles as a4PageStyles };
