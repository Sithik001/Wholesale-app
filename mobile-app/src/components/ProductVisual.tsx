import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Product } from '../types';
import { radius } from '../theme';

interface ProductVisualProps {
  placeholder: Product['imagePlaceholder'];
  size?: 'sm' | 'md' | 'lg';
  outOfStock?: boolean;
  badgeText?: string;
}

const DIMENSIONS = {
  sm: { box: 64, icon: 28, fontSize: 8 },
  md: { box: 96, icon: 40, fontSize: 9 },
  lg: { box: 220, icon: 84, fontSize: 12 },
} as const;

export const ProductVisual: React.FC<ProductVisualProps> = ({
  placeholder,
  size = 'md',
  outOfStock = false,
  badgeText,
}) => {
  const dim = DIMENSIONS[size];
  const iconName = (placeholder.icon || 'cube-outline') as keyof typeof Ionicons.glyphMap;

  return (
    <View
      style={[
        styles.container,
        size === 'lg'
          ? styles.containerLarge
          : { width: dim.box, height: dim.box },
        { backgroundColor: placeholder.bgColor },
      ]}
    >
      <View
        style={[
          styles.innerGlow,
          {
            backgroundColor: placeholder.accentColor,
            opacity: size === 'lg' ? 0.1 : 0.08,
          },
        ]}
      />
      <Ionicons
        name={iconName}
        size={dim.icon}
        color={outOfStock ? '#64748B' : placeholder.accentColor}
      />
      <Text
        style={[
          styles.label,
          {
            fontSize: dim.fontSize,
            color: outOfStock ? '#64748B' : placeholder.accentColor,
          },
        ]}
        numberOfLines={1}
      >
        {placeholder.label}
      </Text>

      {badgeText && !outOfStock ? (
        <View style={styles.cornerBadge}>
          <Text style={styles.cornerBadgeText}>{badgeText}</Text>
        </View>
      ) : null}

      {outOfStock ? (
        <View style={styles.outOverlay}>
          <Text
            style={[
              styles.outText,
              { fontSize: size === 'lg' ? 13 : 9 },
            ]}
          >
            OUT OF STOCK
          </Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  containerLarge: {
    width: '100%',
    height: 220,
    borderRadius: radius.lg,
  },
  innerGlow: {
    position: 'absolute',
    width: '72%',
    height: '72%',
    borderRadius: 999,
  },
  label: {
    marginTop: 4,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  cornerBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#047857',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  cornerBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  outOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 23, 42, 0.52)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  outText: {
    color: '#FFFFFF',
    fontWeight: '800',
    letterSpacing: 0.6,
    textAlign: 'center',
  },
});
