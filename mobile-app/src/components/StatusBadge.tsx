import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { OrderStatus } from '../types';
import { colors, radius, statusTheme } from '../theme';

export const OrderStatusBadge: React.FC<{ status: OrderStatus }> = ({
  status,
}) => {
  const theme = statusTheme[status];
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: theme.bg, borderColor: theme.border },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: theme.color }]} />
      <Text style={[styles.text, { color: theme.color }]}>{status}</Text>
    </View>
  );
};

export const StockStatusBadge: React.FC<{
  inStock: boolean;
  stockCount: number;
}> = ({ inStock, stockCount }) => {
  const isAvailable = inStock && stockCount > 0;
  const isLow = isAvailable && stockCount <= 10;

  const bg = !isAvailable
    ? colors.dangerLight
    : isLow
      ? colors.warningLight
      : colors.successLight;
  const fg = !isAvailable
    ? colors.danger
    : isLow
      ? colors.warning
      : colors.success;
  const border = !isAvailable ? '#FCA5A5' : isLow ? '#FCD34D' : '#6EE7B7';
  const label = !isAvailable
    ? 'Out of Stock'
    : isLow
      ? `Low Stock (${stockCount})`
      : `In Stock (${stockCount})`;

  return (
    <View style={[styles.badge, { backgroundColor: bg, borderColor: border }]}>
      <View style={[styles.dot, { backgroundColor: fg }]} />
      <Text style={[styles.text, { color: fg }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
  },
});
