import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';

interface QuantityStepperProps {
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
  size?: 'sm' | 'md';
  disabled?: boolean;
}

export const QuantityStepper: React.FC<QuantityStepperProps> = ({
  value,
  min,
  max,
  onChange,
  size = 'md',
  disabled = false,
}) => {
  const canDecrement = !disabled && value > min;
  const canIncrement = !disabled && value < max;
  const btnSize = size === 'sm' ? 30 : 38;
  const iconSize = size === 'sm' ? 15 : 18;

  return (
    <View style={[styles.container, disabled && styles.disabled]}>
      <TouchableOpacity
        style={[
          styles.btn,
          { width: btnSize, height: btnSize },
          !canDecrement && styles.btnMuted,
        ]}
        onPress={() => canDecrement && onChange(value - 1)}
        disabled={!canDecrement}
        accessibilityRole="button"
        accessibilityLabel="Decrease quantity"
      >
        <Ionicons
          name="remove"
          size={iconSize}
          color={canDecrement ? colors.textPrimary : colors.textMuted}
        />
      </TouchableOpacity>
      <Text
        style={[
          styles.value,
          size === 'sm' ? styles.valueSm : styles.valueMd,
        ]}
      >
        {value}
      </Text>
      <TouchableOpacity
        style={[
          styles.btn,
          { width: btnSize, height: btnSize },
          !canIncrement && styles.btnMuted,
        ]}
        onPress={() => canIncrement && onChange(value + 1)}
        disabled={!canIncrement}
        accessibilityRole="button"
        accessibilityLabel="Increase quantity"
      >
        <Ionicons
          name="add"
          size={iconSize}
          color={canIncrement ? colors.textPrimary : colors.textMuted}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    padding: 3,
    alignSelf: 'flex-start',
  },
  disabled: {
    opacity: 0.55,
  },
  btn: {
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  btnMuted: {
    backgroundColor: colors.surfaceAlt,
    borderColor: 'transparent',
  },
  value: {
    textAlign: 'center',
    fontWeight: '700',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  valueSm: {
    minWidth: 32,
    fontSize: 13,
  },
  valueMd: {
    minWidth: 42,
    fontSize: 15,
  },
});
