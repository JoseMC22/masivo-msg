import React from 'react';
import { Document, Page, StyleSheet } from '@react-pdf/renderer';

/** A5 dimensions in points (1 pt = 1/72 inch). */
const A5_WIDTH = 419.53;
const A5_HEIGHT = 595.28;

const styles = StyleSheet.create({
  page: {
    width: A5_WIDTH,
    height: A5_HEIGHT,
    padding: 30,
    fontSize: 9,
    lineHeight: 1.3,
  },
});

interface A5LayoutProps {
  children: React.ReactNode;
}

/**
 * A5 base layout wrapper.
 * Renders a single-page Document with A5 dimensions.
 * Use as the root when building a multi-page PDF:
 * wrap each page's content in a Page element with this layout's styles.
 */
export function A5Layout({ children }: A5LayoutProps) {
  return (
    <Document>
      <Page size={{ width: A5_WIDTH, height: A5_HEIGHT }} style={styles.page}>
        {children}
      </Page>
    </Document>
  );
}

export { styles as a5PageStyles };
