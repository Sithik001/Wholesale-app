import React, { useEffect, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { colors, radius, shadow, spacing } from '../theme';

const TOAST_STYLES = {
  success: { bg: '#065F46', icon: 'checkmark-circle' as const },
  error: { bg: '#991B1B', icon: 'alert-circle' as const },
  info: { bg: '#1E293B', icon: 'information-circle' as const },
};

export const ToastBanner: React.FC = () => {
  const { toast, dismissToast } = useApp();
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(-80)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (toast) {
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          bounciness: 6,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      translateY.setValue(-80);
      opacity.setValue(0);
    }
  }, [opacity, toast, translateY]);

  if (!toast) return null;

  const variant = TOAST_STYLES[toast.type];

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrapper, { top: Math.max(insets.top, 12) + 8 }]}
    >
      <Animated.View
        style={[
          styles.toast,
          { backgroundColor: variant.bg, opacity, transform: [{ translateY }] },
        ]}
      >
        <Ionicons name={variant.icon} size={20} color="#FFFFFF" />
        <Text style={styles.message} numberOfLines={2}>
          {toast.message}
        </Text>
        <TouchableOpacity
          onPress={dismissToast}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel="Dismiss notification"
        >
          <Ionicons name="close" size={18} color="rgba(255,255,255,0.85)" />
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 9999,
    alignItems: 'center',
  },
  toast: {
    width: '100%',
    maxWidth: 460,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    ...shadow.elevated,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  message: {
    flex: 1,
    color: colors.surface,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
});
