import React from 'react';
import { View, Text, StyleSheet } from '@react-pdf/renderer';
import type { PredialRow } from '../../../../domain/entities/PredialRow';

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  header: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  fieldRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  label: {
    width: 120,
    fontWeight: 'bold',
    fontSize: 10,
  },
  value: {
    flex: 1,
    fontSize: 10,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: '#999',
    marginVertical: 12,
  },
});

interface Cara1Props {
  data: PredialRow;
}

/**
 * Cara 1 (first side) of the Predial template.
 * Displays taxpayer identification and property details.
 */
export function Cara1({ data }: Cara1Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Predial — Cara 1</Text>

      <View style={styles.fieldRow}>
        <Text style={styles.label}>Contribuyente:</Text>
        <Text style={styles.value}>{data.nombre}</Text>
      </View>
      <View style={styles.fieldRow}>
        <Text style={styles.label}>Código:</Text>
        <Text style={styles.value}>{data.codigoContribuyente}</Text>
      </View>
      <View style={styles.fieldRow}>
        <Text style={styles.label}>Domicilio:</Text>
        <Text style={styles.value}>{data.domicilio}</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.fieldRow}>
        <Text style={styles.label}>Partida Inmobiliaria:</Text>
        <Text style={styles.value}>{data.partidaInmobiliaria}</Text>
      </View>
      <View style={styles.fieldRow}>
        <Text style={styles.label}>Clave Catastral:</Text>
        <Text style={styles.value}>{data.claveCatastral}</Text>
      </View>
      <View style={styles.fieldRow}>
        <Text style={styles.label}>Ubicación:</Text>
        <Text style={styles.value}>{data.ubicacion}</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.fieldRow}>
        <Text style={styles.label}>Ejercicio:</Text>
        <Text style={styles.value}>{data.ejercicio}</Text>
      </View>
      <View style={styles.fieldRow}>
        <Text style={styles.label}>Base Imponible:</Text>
        <Text style={styles.value}>${data.baseImponible.toFixed(2)}</Text>
      </View>
      <View style={styles.fieldRow}>
        <Text style={styles.label}>Alícuota:</Text>
        <Text style={styles.value}>{data.alicuota}%</Text>
      </View>
      <View style={styles.fieldRow}>
        <Text style={styles.label}>Total:</Text>
        <Text style={styles.value}>${data.total.toFixed(2)}</Text>
      </View>
    </View>
  );
}
