import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import { GlassCard } from '@/components/GlassCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { resolvePlan, todayWeekday, WEEK_ORDER, WEEKDAYS } from '@/logic/schedule';
import { useProgramStore } from '@/stores/program';
import { colors, spacing, type } from '@/theme';

/**
 * The weekly planner. Each weekday holds at most one workout, which then
 * recurs every week (drives the home "Today's workout"). Tapping an empty day
 * creates a workout for it (#6); tapping a filled day offers Start / Edit /
 * Delete & create new — the day-conflict choices from #4.
 */
export default function Schedule() {
  const router = useRouter();
  const schedule = useProgramStore((s) => s.schedule);
  const customPlans = useProgramStore((s) => s.customPlans);
  const setTodayPlan = useProgramStore((s) => s.setTodayPlan);
  const clearDay = useProgramStore((s) => s.clearDay);

  const today = todayWeekday();

  const createForDay = (weekday: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(`/train/new-workout?day=${weekday}`);
  };

  const onDayPress = (weekday: number) => {
    const planId = schedule[weekday];
    const plan = resolvePlan(planId, customPlans);
    if (!plan) {
      createForDay(weekday);
      return;
    }
    // Day already has a workout — the #4 choices.
    Alert.alert(`${WEEKDAYS[weekday]} · ${plan.name}`, undefined, [
      {
        text: 'Start workout',
        onPress: () => {
          setTodayPlan(plan);
          router.push('/workout/active');
        },
      },
      {
        text: 'Edit workout',
        onPress: () =>
          router.push(`/train/new-workout?editId=${plan.id}&day=${weekday}`),
      },
      {
        text: 'Delete & create new',
        style: 'destructive',
        onPress: () => {
          clearDay(weekday);
          createForDay(weekday);
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="Weekly schedule" />
      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.sm, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[type.footnote, { marginBottom: spacing.lg }]}>
          Assign a workout to each day — it'll come back every week. Tap a day to
          add, edit, or replace its workout.
        </Text>

        {WEEK_ORDER.map((weekday) => {
          const plan = resolvePlan(schedule[weekday], customPlans);
          const isToday = weekday === today;
          return (
            <View key={weekday} style={{ marginBottom: 10 }}>
              <GlassCard onPress={() => onDayPress(weekday)} style={isToday ? styles.todayCard : undefined}>
                <View style={styles.row}>
                  <View style={{ flex: 1 }}>
                    <View style={styles.dayRow}>
                      <Text style={type.headline}>{WEEKDAYS[weekday]}</Text>
                      {isToday && (
                        <View style={styles.todayPill}>
                          <Text style={styles.todayPillText}>TODAY</Text>
                        </View>
                      )}
                    </View>
                    <Text
                      style={[
                        type.footnote,
                        { marginTop: 2, color: plan ? colors.primary : colors.textTertiary },
                      ]}
                      numberOfLines={1}
                    >
                      {plan
                        ? `${plan.name} · ${plan.exercises.length} exercise${plan.exercises.length === 1 ? '' : 's'}`
                        : 'Rest day — tap to add a workout'}
                    </Text>
                  </View>
                  <Ionicons
                    name={plan ? 'ellipsis-horizontal' : 'add'}
                    size={20}
                    color={colors.textTertiary}
                  />
                </View>
              </GlassCard>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dayRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  todayCard: { borderColor: colors.primary, borderWidth: 1 },
  todayPill: {
    backgroundColor: colors.primarySoft,
    borderRadius: 100,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  todayPillText: { color: colors.primary, fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
});
