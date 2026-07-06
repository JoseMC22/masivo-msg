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
  statusBadge: {
    padding: 4,
    backgroundColor: '#e6ffe6',
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
});

interface Cara2Props {
  data: PredialRow;
}

/**
 * Cara 2 (second side) of the Predial template.
 * Displays payment status, period details, and additional info.
 */
export function Cara2({ data }: Cara2Props) {
  const isPaid = data.estado?.toUpperCase() === 'PAGADO' ||
    data.estado?.toUpperCase() === 'CANCELADO';

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Predial — Cara 2</Text>

      <View style={styles.fieldRow}>
        <Text style={styles.label}>Contribuyente:</Text>
        <Text style={styles.value}>{data.nombre}</Text>
      </View>
      <View style={styles.fieldRow}>
        <Text style={styles.label}>Código:</Text>
        <Text style={styles.value}>{data.codigoContribuyente}</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.fieldRow}>
        <Text style={styles.label}>Estado:</Text>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>{data.estado}</Text>
        </View>
      </View>
      <View style={styles.fieldRow}>
        <Text style={styles.label}>Período:</Text>
        <Text style={styles.value}>{data.periodo}</Text>
      </View>
      <View style={styles.fieldRow}>
        <Text style={styles.label}>Vencimiento:</Text>
        <Text style={styles.value}>{data.vencimiento}</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.fieldRow}>
        <Text style={styles.label}>Partida:</Text>
        <Text style={styles.value}>{data.partidaInmobiliaria}</Text>
      </View>
      <View style={styles.fieldRow}>
        <Text style={styles.label}>Domicilio:</Text>
        <Text style={styles.value}>{data.domicilio}</Text>
      </View>
    </View>
  );
}
