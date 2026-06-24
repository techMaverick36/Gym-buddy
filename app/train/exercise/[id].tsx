import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { GlassCard } from '@/components/GlassCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useExerciseLibrary } from '@/stores/program';
import { colors, radius, spacing, type } from '@/theme';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Exercise detail — muscle chips and numbered how-to steps. */
export default function ExerciseDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const library = useExerciseLibrary();
  const exercise = library.find((e) => e.id === id);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title={exercise?.name ?? 'Exercise'} />
      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.sm, paddingBottom: 48 }}
        showsVerticalScrollIndicator={false}
      >
        {!exercise ? (
          <Text style={type.headline}>Exercise not found</Text>
        ) : (
          <>
            <View style={styles.media}>
              <Ionicons name="image-outline" size={44} color={colors.textTertiary} />
            </View>

            <View style={styles.chips}>
              {exercise.muscleGroups.map((group) => (
                <Text key={group} style={styles.chip}>
                  {cap(group)}
                </Text>
              ))}
              {!!exercise.equipment && (
                <Text style={[styles.chip, { color: colors.primary }]}>
                  {cap(exercise.equipment)}
                </Text>
              )}
            </View>

            {exercise.instructions.length > 0 && (
              <>
                <Text style={[type.title3, { marginTop: spacing.xxl, marginBottom: spacing.md }]}>
                  How to do it
                </Text>
                <GlassCard>
                  {exercise.instructions.map((step, i) => (
                    <View
                      key={i}
                      style={[styles.step, i > 0 && { marginTop: spacing.md }]}
                    >
                      <Text style={styles.stepNumber}>{i + 1}.</Text>
                      <Text style={[type.body, { flex: 1, lineHeight: 23 }]}>{step}</Text>
                    </View>
                  ))}
                </GlassCard>
              </>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  media: {
    aspectRatio: 16 / 9,
    borderRadius: radius.card,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.lg },
  chip: {
    color: colors.textSecondary,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.pill,
    paddingHorizontal: 13,
    paddingVertical: 7,
    fontSize: 13,
    fontWeight: '600',
    overflow: 'hidden',
  },
  step: { flexDirection: 'row', gap: 12 },
  stepNumber: { color: colors.primary, fontSize: 17, fontWeight: '700' },
});
