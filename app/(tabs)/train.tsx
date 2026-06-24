import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SectionHeader } from '@/components/Bits';
import { Button } from '@/components/Button';
import { GlassCard } from '@/components/GlassCard';
import { resolvePlan, todayWeekday, WEEKDAYS } from '@/logic/schedule';
import { useProgramStore } from '@/stores/program';
import { useSessionStore } from '@/stores/session';
import { colors, spacing, TAB_BAR_CLEARANCE, type } from '@/theme';
import { dayKey, todayKey, WorkoutPlan } from '@/types';

/** Train hub — today's scheduled workout, create, quick access, My workouts. */
export default function Train() {
  const router = useRouter();
  const schedule = useProgramStore((s) => s.schedule);
  const customPlans = useProgramStore((s) => s.customPlans);
  const setTodayPlan = useProgramStore((s) => s.setTodayPlan);
  const session = useSessionStore((s) => s.session);
  const pruneStaleSession = useSessionStore((s) => s.pruneStaleSession);

  useEffect(() => {
    pruneStaleSession();
  }, [pruneStaleSession]);

  // A workout paused earlier today (with logged sets) can be resumed.
  const resumable =
    !!session && dayKey(session.startedAt) === todayKey() && session.exercises.length > 0;

  // Today's workout comes from the weekly schedule, not a persisted plan.
  const today = todayWeekday();
  const todaysPlan = resolvePlan(schedule[today], customPlans);

  const resume = () => router.push('/workout/active');
  const startToday = () => {
    if (!todaysPlan) return;
    setTodayPlan(todaysPlan);
    router.push('/workout/active');
  };
  const planToday = () => router.push(`/train/new-workout?day=${today}`);

  // The workout's own page: set log per exercise + Start / How it works / Delete.
  const openWorkout = (plan: WorkoutPlan) => router.push(`/train/workout/${plan.id}`);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, paddingBottom: TAB_BAR_CLEARANCE }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[type.largeTitle, { marginBottom: spacing.xl }]}>Train</Text>

        {/* ── Create new workout ── */}
        <GlassCard onPress={() => router.push('/train/new-workout')}>
          <View style={styles.row}>
            <View style={styles.createIcon}>
              <Ionicons name="add" size={26} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={type.headline}>Create new workout</Text>
              <Text style={[type.footnote, { marginTop: 2 }]}>
                Name it, pick exercises, make it yours
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
          </View>
        </GlassCard>

        {/* ── Today's workout (from the weekly schedule) ── */}
        <GlassCard
          padding={0}
          style={{ marginTop: spacing.lg }}
          onPress={resumable ? resume : todaysPlan ? startToday : planToday}
        >
          <LinearGradient
            colors={['rgba(0, 229, 255, 0.30)', 'rgba(0, 229, 255, 0.02)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ padding: spacing.xl }}
          >
            <Text style={type.footnote}>
              {resumable ? 'Workout in progress' : `${WEEKDAYS[today]}'s workout`}
            </Text>
            <Text style={[type.title2, { marginTop: 4 }]}>
              {resumable
                ? (session?.planName ?? 'Resume workout')
                : (todaysPlan?.name ?? 'Rest day — tap to plan one')}
            </Text>
          </LinearGradient>
          <View style={styles.heroBottom}>
            {resumable ? (
              <Meta icon="play" label="Resume where you left off" />
            ) : todaysPlan ? (
              <Meta icon="barbell-outline" label={`${todaysPlan.exercises.length} exercises`} />
            ) : (
              <Meta icon="calendar-outline" label={`Set up ${WEEKDAYS[today]}`} />
            )}
            <View style={{ flex: 1 }} />
            <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
          </View>
        </GlassCard>

        <Button
          label={resumable ? 'Resume workout' : todaysPlan ? 'Start workout' : `Plan ${WEEKDAYS[today]}'s workout`}
          icon={resumable || todaysPlan ? 'play' : 'calendar-outline'}
          style={{ marginTop: spacing.lg }}
          onPress={resumable ? resume : todaysPlan ? startToday : planToday}
        />
        <Button
          label="Train by muscle group"
          icon="grid-outline"
          variant="glass"
          style={{ marginTop: spacing.md }}
          onPress={() => router.push('/train/build')}
        />

        {/* ── Learn: muscle anatomy ── */}
        <GlassCard onPress={() => router.push('/learn/anatomy')} style={{ marginTop: spacing.lg }}>
          <View style={styles.row}>
            <View style={styles.workoutIcon}>
              <Ionicons name="body" size={22} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={type.headline}>Muscle anatomy guide</Text>
              <Text style={[type.footnote, { marginTop: 2 }]}>
                Learn what every muscle does and how to train it
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
          </View>
        </GlassCard>

        {/* ── Quick access ── */}
        <View style={{ marginTop: spacing.xxl }}>
          <SectionHeader title="Quick access" />
          <View style={styles.tiles}>
            <QuickTile
              icon="calendar-outline"
              label="Schedule"
              onPress={() => router.push('/train/schedule')}
            />
            <QuickTile
              icon="list-outline"
              label="Programs"
              onPress={() => router.push('/train/plans')}
            />
            <QuickTile
              icon="book-outline"
              label="Exercises"
              onPress={() => router.push('/train/exercises')}
            />
            <QuickTile
              icon="time-outline"
              label="History"
              onPress={() => router.push('/train/history')}
            />
          </View>
        </View>

        {/* ── My workouts ── */}
        <View style={{ marginTop: spacing.xxl }}>
          <SectionHeader title="My workouts" />
          {customPlans.length === 0 ? (
            <Text style={type.footnote}>
              Workouts you create will live here — tap "Create new workout" above.
            </Text>
          ) : (
            customPlans.map((plan) => (
              <View key={plan.id} style={{ marginBottom: 10 }}>
                <GlassCard onPress={() => openWorkout(plan)}>
                  <View style={styles.row}>
                    <View style={styles.workoutIcon}>
                      <Ionicons name="construct-outline" size={20} color={colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={type.headline}>{plan.name}</Text>
                      <Text style={[type.footnote, { marginTop: 2 }]} numberOfLines={1}>
                        {plan.exercises.length} exercise{plan.exercises.length === 1 ? '' : 's'}
                        {plan.description ? ` · ${plan.description}` : ''}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
                  </View>
                </GlassCard>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Meta({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  return (
    <View style={styles.meta}>
      <Ionicons name={icon} size={16} color={colors.textSecondary} />
      <Text style={type.subhead}>{label}</Text>
    </View>
  );
}

function QuickTile({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <View style={{ flex: 1 }}>
      <GlassCard onPress={onPress} padding={0}>
        <View style={styles.tile}>
          <Ionicons name={icon} size={24} color={colors.primary} />
          <Text style={[type.caption, { color: colors.text, marginTop: 8 }]}>{label}</Text>
        </View>
      </GlassCard>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  createIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  workoutIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    padding: spacing.xl,
    paddingTop: spacing.lg,
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tiles: { flexDirection: 'row', gap: 12 },
  tile: { alignItems: 'center', paddingVertical: 20 },
});
