import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';

import { colors, radius, spacing } from '../theme';

interface Props {
  children: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  /** Inner padding; defaults to 16. Pass 0 for media/edge-to-edge content. */
  padding?: number;
  /** Blur strength behind the glass. */
  intensity?: number;
}

/**
 * The signature surface: a frosted, hairline-bordered card in the style of
 * Apple Fitness. Pressable cards dim slightly and tick with a light haptic.
 */
export function GlassCard({ children, onPress, style, padding = spacing.lg, intensity = 40 }: Props) {
  const body = (
    <View style={[styles.card, style]}>
      <BlurView tint="dark" intensity={intensity} style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, styles.tint]} />
      <View style={{ padding }}>{children}</View>
    </View>
  );

  if (!onPress) return body;

  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      style={({ pressed }) => ({ opacity: pressed ? 0.82 : 1, transform: [{ scale: pressed ? 0.985 : 1 }] })}
    >
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.hairline,
  },
  tint: {
    backgroundColor: colors.glass,
  },
});
