import React from 'react';
import { View, Text, StyleSheet } from '@react-pdf/renderer';
import type { ArbitriosRow } from '../../../../domain/entities/ArbitriosRow';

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
  section: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 6,
    color: '#333',
  },
  fieldRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  label: {
    width: 140,
    fontWeight: 'bold',
    fontSize: 10,
  },
  value: {
    flex: 1,
    fontSize: 10,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    marginVertical: 8,
  },
  statusPaid: {
    color: '#2e7d32',
    fontWeight: 'bold',
  },
  statusPending: {
    color: '#c62828',
    fontWeight: 'bold',
  },
});

interface TemplateProps {
  data: ArbitriosRow;
}

/**
 * Arbitrios single-side template.
 * Displays taxpayer info, rubro details, and payment status.
 */
export function ArbitriosTemplate({ data }: TemplateProps) {
  const isPaid = data.estado?.toUpperCase() === 'PAGADO' ||
    data.estado?.toUpperCase() === 'CANCELADO';

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Arbitrios</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Datos del Contribuyente</Text>
        <View style={styles.fieldRow}>
          <Text style={styles.label}>Nombre:</Text>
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
      </View>

      <View style={styles.divider} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Rubro</Text>
        <View style={styles.fieldRow}>
          <Text style={styles.label}>Rubro:</Text>
          <Text style={styles.value}>{data.rubro}</Text>
        </View>
        <View style={styles.fieldRow}>
          <Text style={styles.label}>Descripción:</Text>
          <Text style={styles.value}>{data.rubroDescripcion}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Impuesto</Text>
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

      <View style={styles.divider} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Pago</Text>
        <View style={styles.fieldRow}>
          <Text style={styles.label}>Estado:</Text>
          <Text style={isPaid ? styles.statusPaid : styles.statusPending}>
            {data.estado}
          </Text>
        </View>
        <View style={styles.fieldRow}>
          <Text style={styles.label}>Período:</Text>
          <Text style={styles.value}>{data.periodo}</Text>
        </View>
        <View style={styles.fieldRow}>
          <Text style={styles.label}>Vencimiento:</Text>
          <Text style={styles.value}>{data.vencimiento}</Text>
        </View>
      </View>
    </View>
  );
}
