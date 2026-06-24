import * as Haptics from 'expo-haptics';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, radius } from '../theme';

interface Props {
  label: string;
  onPress?: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  /** 'primary' = filled orange pill; 'glass' = translucent secondary. */
  variant?: 'primary' | 'glass';
  style?: ViewStyle;
}

/** Full-width pill button — Apple-style with a medium haptic on tap. */
export function Button({
  label,
  onPress,
  icon,
  loading = false,
  disabled = false,
  variant = 'primary',
  style,
}: Props) {
  const inactive = disabled || loading || !onPress;
  return (
    <Pressable
      onPress={() => {
        if (inactive) return;
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onPress?.();
      }}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary' ? styles.primary : styles.glass,
        inactive && { opacity: 0.45 },
        pressed && !inactive && { opacity: 0.85, transform: [{ scale: 0.985 }] },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <View style={styles.row}>
          {icon && (
            <Ionicons
              name={icon}
              size={19}
              color={variant === 'primary' ? '#fff' : colors.text}
              style={{ marginRight: 7 }}
            />
          )}
          <Text style={[styles.label, variant === 'glass' && { color: colors.text }]}>
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 54,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.primary },
  glass: {
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.hairline,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  label: { fontSize: 17, fontWeight: '600', color: '#fff' },
});
