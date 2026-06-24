import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import DraggableFlatList, {
  RenderItemParams,
  ScaleDecorator,
} from 'react-native-draggable-flatlist';

import { Button } from '@/components/Button';
import { GlassCard } from '@/components/GlassCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { programCatalogue } from '@/data/programs';
import { confirmDeleteWorkout } from '@/logic/deleteWorkout';
import { dayLabel, lastLoggedDate } from '@/logic/workoutLog';
import { useProgramStore } from '@/stores/program';
import { useSessionStore } from '@/stores/session';
import { colors, spacing, type } from '@/theme';
import { PlanExercise } from '@/types';

/**
 * The workout's own page: its exercises with the last day each was logged,
 * tapping through to the full dated set log. Custom workouts can be
 * drag-reordered (grab the ≡ handle) — the new order is saved to the plan.
 */
export default function WorkoutDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const customPlans = useProgramStore((s) => s.customPlans);
  const todayPlan = useProgramStore((s) => s.todayPlan);
  const setTodayPlan = useProgramStore((s) => s.setTodayPlan);
  const deleteCustomPlan = useProgramStore((s) => s.deleteCustomPlan);
  const saveCustomPlan = useProgramStore((s) => s.saveCustomPlan);
  const history = useSessionStore((s) => s.history);
  const prs = useSessionStore((s) => s.prs);
  const deletePRs = useSessionStore((s) => s.deletePRs);

  const plan =
    customPlans.find((p) => p.id === id) ??
    programCatalogue.find((p) => p.id === id) ??
    (todayPlan?.id === id ? todayPlan : undefined);

  const isCustom = !!plan?.isCustom && customPlans.some((p) => p.id === plan?.id);

  // Local copy so drags feel instant; re-seed only when the plan identity
  // changes (navigation / async store rehydration), never on our own saves.
  const [items, setItems] = useState<PlanExercise[]>(plan?.exercises ?? []);
  useEffect(() => {
    setItems(plan?.exercises ?? []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan?.id]);

  if (!plan) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <ScreenHeader title="Workout" />
        <Text style={[type.headline, { padding: spacing.xl }]}>Workout not found</Text>
      </View>
    );
  }

  const start = () => {
    setTodayPlan(plan);
    router.push('/workout/active');
  };

  const openLog = (exercise: PlanExercise) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({
      pathname: '/train/exercise-log/[id]',
      params: { id: exercise.exerciseId, name: exercise.name },
    });
  };

  const onDragEnd = ({ data }: { data: PlanExercise[] }) => {
    setItems(data);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // Persist the new order into the custom plan.
    if (isCustom) saveCustomPlan({ ...plan, exercises: data });
  };

  const confirmDelete = () =>
    confirmDeleteWorkout({
      plan,
      customPlans,
      prs,
      deletePlan: deleteCustomPlan,
      deletePRs,
      onDone: () => router.back(),
    });

  const renderItem = ({ item, drag, isActive }: RenderItemParams<PlanExercise>) => {
    const last = lastLoggedDate(history, item.exerciseId);
    return (
      <ScaleDecorator>
        <View style={{ marginBottom: 10 }}>
          <GlassCard style={isActive ? styles.activeCard : undefined}>
            <View style={styles.row}>
              {isCustom && (
                <Pressable onPressIn={drag} hitSlop={10} disabled={isActive}>
                  <Ionicons name="reorder-three" size={24} color={colors.textTertiary} />
                </Pressable>
              )}
              <Pressable style={{ flex: 1 }} onPress={() => openLog(item)}>
                <View style={styles.rowInner}>
                  <View style={{ flex: 1 }}>
                    <Text style={type.headline}>{item.name}</Text>
                    <Text style={[type.caption, { marginTop: 2 }]}>
                      {item.sets} × {item.targetReps} target
                    </Text>
                  </View>
                  <Text style={[type.footnote, last ? { color: colors.primary } : undefined]}>
                    {last ? dayLabel(last) : 'No sets yet'}
                  </Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
                </View>
              </Pressable>
            </View>
          </GlassCard>
        </View>
      </ScaleDecorator>
    );
  };

  const Header = (
    <View>
      {!!plan.description && (
        <Text style={[type.subhead, { marginBottom: spacing.lg }]}>{plan.description}</Text>
      )}
      <Button label="Start workout" icon="play" onPress={start} />
      <Button
        label="How it works"
        icon="school-outline"
        variant="glass"
        style={{ marginTop: spacing.md }}
        onPress={() => router.push(`/train/orientation?planId=${plan.id}`)}
      />
      <View style={styles.exHeader}>
        <Text style={[type.title3, { flex: 1 }]}>Exercises</Text>
        {isCustom && items.length > 1 && (
          <View style={styles.reorderHint}>
            <Ionicons name="reorder-three" size={15} color={colors.textSecondary} />
            <Text style={type.caption}>Hold to reorder</Text>
          </View>
        )}
      </View>
    </View>
  );

  const Footer = (
    <Text style={[type.footnote, { marginTop: spacing.sm }]}>
      Tap an exercise to see every set you've logged for it, by date.
      {isCustom ? ' Drag the ≡ handle to set your order.' : ''}
    </Text>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader
        title={plan.name}
        right={
          isCustom ? (
            <Ionicons
              name="trash-outline"
              size={22}
              color={colors.textSecondary}
              onPress={confirmDelete}
            />
          ) : undefined
        }
      />
      <DraggableFlatList
        data={items}
        keyExtractor={(it) => it.exerciseId}
        renderItem={renderItem}
        onDragEnd={onDragEnd}
        ListHeaderComponent={Header}
        ListFooterComponent={Footer}
        containerStyle={{ flex: 1 }}
        contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.sm, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowInner: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  activeCard: { borderColor: colors.primary, borderWidth: 1 },
  exHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xxl,
    marginBottom: spacing.md,
  },
  reorderHint: { flexDirection: 'row', alignItems: 'center', gap: 5 },
});
