import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing, type } from '../theme';

interface Props {
  title: string;
  /** 'back' = chevron + Back (pushed screens); 'cancel' = Cancel (modals). */
  back?: 'back' | 'cancel';
  /** Optional action on the right (e.g. a + button). */
  right?: React.ReactNode;
}

/**
 * Custom in-app header for pushed screens. Replaces the native header, whose
 * back button taps are unreliable on recent iOS — this one is our own
 * Pressable and always works. Swipe-back still works natively.
 */
export function ScreenHeader({ title, back = 'back', right }: Props) {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const goBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  return (
    <View style={[styles.wrap, { paddingTop: insets.top + 4 }]}>
      <View style={styles.row}>
        <Pressable
          onPress={goBack}
          hitSlop={14}
          style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
        >
          {back === 'back' && (
            <Ionicons name="chevron-back" size={26} color={colors.primary} />
          )}
          <Text style={styles.backLabel}>{back === 'back' ? 'Back' : 'Cancel'}</Text>
        </Pressable>
        <View style={{ flex: 1 }} />
        {right}
      </View>
      <Text style={[type.largeTitle, { marginTop: 6 }]} numberOfLines={1}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
  },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 34 },
  back: { flexDirection: 'row', alignItems: 'center', marginLeft: -8 },
  backLabel: { color: colors.primary, fontSize: 17 },
});
