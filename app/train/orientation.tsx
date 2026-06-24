import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { CoachCard } from '@/components/CoachCard';
import { GlassCard } from '@/components/GlassCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { programCatalogue } from '@/data/programs';
import { orientExercise, orientationIntro, spotterPrinciple } from '@/logic/orientation';
import { useExerciseLibrary, useProgramStore } from '@/stores/program';
import { colors, radius, spacing, type } from '@/theme';

/**
 * The workout orientation — Spotter's edge over plain trackers: before you
 * train a workout, the coach briefs you on what every exercise builds, how
 * your body will react, and how long it needs to recover.
 */
export default function Orientation() {
  const router = useRouter();
  const { planId, fresh } = useLocalSearchParams<{ planId: string; fresh?: string }>();
  const customPlans = useProgramStore((s) => s.customPlans);
  const todayPlan = useProgramStore((s) => s.todayPlan);
  const setTodayPlan = useProgramStore((s) => s.setTodayPlan);
  const library = useExerciseLibrary();

  const plan =
    customPlans.find((p) => p.id === planId) ??
    programCatalogue.find((p) => p.id === planId) ??
    (todayPlan?.id === planId ? todayPlan : undefined);

  const byId = new Map(library.map((e) => [e.id, e]));

  const startNow = () => {
    if (!plan) return;
    setTodayPlan(plan);
    router.replace('/workout/active');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="How it works" />
      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.sm, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        {!plan ? (
          <Text style={type.headline}>Workout not found</Text>
        ) : (
          <>
            {fresh === '1' && (
              <View style={styles.savedBanner}>
                <Ionicons name="checkmark-circle" size={18} color={colors.green} />
                <Text style={[type.subhead, { color: colors.text, flex: 1 }]}>
                  {plan.name} saved to My workouts.
                </Text>
              </View>
            )}

            <CoachCard message={orientationIntro(plan.name)} />

            <View style={{ marginTop: spacing.xl }}>
              {plan.exercises.map((planExercise) => {
                const exercise = byId.get(planExercise.exerciseId);
                if (!exercise) return null;
                const info = orientExercise(exercise);
                return (
                  <View key={planExercise.exerciseId} style={{ marginBottom: 12 }}>
                    <GlassCard>
                      <View style={styles.headerRow}>
                        <Text style={[type.headline, { flex: 1 }]}>{exercise.name}</Text>
                        <View
                          style={[
                            styles.kindBadge,
                            info.kind === 'compound'
                              ? { backgroundColor: colors.primarySoft }
                              : { backgroundColor: 'rgba(10,132,255,0.16)' },
                          ]}
                        >
                          <Text
                            style={[
                              type.caption,
                              { color: info.kind === 'compound' ? colors.primary : colors.blue },
                            ]}
                          >
                            {info.kind}
                          </Text>
                        </View>
                      </View>
                      <Text style={[type.footnote, { marginTop: 4 }]}>{info.kindNote}</Text>

                      <Brief icon="hammer-outline" label="What it builds" body={info.builds} />
                      <Brief icon="pulse-outline" label="How your body reacts" body={info.reaction} />

                      <View style={styles.metaRow}>
                        <View style={styles.metaChip}>
                          <Ionicons name="repeat" size={13} color={colors.textSecondary} />
                          <Text style={type.caption}>
                            {planExercise.sets} × {planExercise.targetReps}
                          </Text>
                        </View>
                        <View style={styles.metaChip}>
                          <Ionicons name="battery-charging" size={13} color={colors.green} />
                          <Text style={[type.caption, { color: colors.green }]}>
                            recovers in ~{info.recoveryHours}h
                          </Text>
                        </View>
                      </View>
                    </GlassCard>
                  </View>
                );
              })}
            </View>

            {/* ── The Spotter principle ── */}
            <View style={styles.principle}>
              <Ionicons name="trending-up" size={20} color={colors.primary} />
              <Text style={[type.subhead, { color: colors.text, flex: 1, lineHeight: 21 }]}>
                {spotterPrinciple}
              </Text>
            </View>
          </>
        )}
      </ScrollView>
      {plan && (
        <View style={{ padding: spacing.xl, paddingTop: spacing.sm, flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Button
              label="Kale, got it"
              variant="glass"
              onPress={() => (fresh === '1' ? router.replace('/(tabs)/train') : router.back())}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Button label="Train it now" icon="play" onPress={startNow} />
          </View>
        </View>
      )}
    </View>
  );
}

function Brief({
  icon,
  label,
  body,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  body: string;
}) {
  return (
    <View style={{ marginTop: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Ionicons name={icon} size={14} color={colors.primary} />
        <Text style={[type.caption, { color: colors.primary, fontWeight: '700' }]}>
          {label.toUpperCase()}
        </Text>
      </View>
      <Text style={[type.subhead, { color: colors.text, lineHeight: 21, marginTop: 4 }]}>
        {body}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  savedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.greenSoft,
    borderRadius: radius.control,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  kindBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 7 },
  metaRow: { flexDirection: 'row', gap: 8, marginTop: spacing.md },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  principle: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.card,
    padding: spacing.lg,
    marginTop: spacing.sm,
  },
});
