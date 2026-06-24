import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Field } from '@/components/Bits';
import { Button } from '@/components/Button';
import { GlassCard } from '@/components/GlassCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { WorkoutPicks } from '@/components/WorkoutPicks';
import { exerciseMatchesGroup, muscleGroupNames } from '@/logic/muscleGroups';
import { WEEKDAYS } from '@/logic/schedule';
import { usePicks } from '@/logic/usePicks';
import { useExerciseLibrary, useProgramStore } from '@/stores/program';
import { colors, radius, spacing, type } from '@/theme';
import { WorkoutPlan } from '@/types';

/**
 * Create or edit a workout program. Params:
 *  - editId: edit an existing custom plan (prefilled, overwritten on save).
 *  - day:    assign the saved plan to a weekday (the schedule flow, #6).
 * Saving lands it in "My workouts" (+ the schedule when a day is given).
 */
export default function NewWorkout() {
  const router = useRouter();
  const { day, editId } = useLocalSearchParams<{ day?: string; editId?: string }>();
  const library = useExerciseLibrary();
  const customExercises = useProgramStore((s) => s.customExercises);
  const customPlans = useProgramStore((s) => s.customPlans);
  const saveCustomPlan = useProgramStore((s) => s.saveCustomPlan);
  const assignToDay = useProgramStore((s) => s.assignToDay);

  const weekday = day != null ? Number(day) : null;
  const editingPlan = editId ? customPlans.find((p) => p.id === editId) : undefined;

  // Derive the display muscle groups an existing plan's exercises belong to,
  // so the picker shows them when editing.
  const deriveGroups = (plan: WorkoutPlan): string[] => {
    const found = new Set<string>();
    for (const ex of plan.exercises) {
      const libEx = library.find((l) => l.id === ex.exerciseId);
      if (!libEx) continue;
      for (const g of muscleGroupNames) if (exerciseMatchesGroup(libEx, g)) found.add(g);
    }
    return [...found];
  };

  const [step, setStep] = useState<1 | 2>(editingPlan ? 2 : 1);
  const [name, setName] = useState(editingPlan?.name ?? '');
  const [description, setDescription] = useState(editingPlan?.description ?? '');
  const [groups, setGroups] = useState<string[]>(() =>
    editingPlan ? deriveGroups(editingPlan) : [],
  );
  const picks = usePicks(
    editingPlan
      ? editingPlan.exercises.map((e) => ({
          id: e.exerciseId,
          name: e.name,
          sets: e.sets,
          reps: e.targetReps,
        }))
      : [],
  );

  // Auto-select a custom exercise created from this flow.
  const prevCustomCount = useRef(customExercises.length);
  useEffect(() => {
    if (customExercises.length > prevCustomCount.current) {
      const fresh = customExercises[customExercises.length - 1];
      picks.add(fresh.id, fresh.name);
    }
    prevCustomCount.current = customExercises.length;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customExercises.length]);

  const toggleGroup = (group: string) =>
    setGroups((g) => (g.includes(group) ? g.filter((x) => x !== group) : [...g, group]));

  const toggleExercise = (id: string, name: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    picks.toggle(id, name);
  };

  const save = () => {
    const count = picks.picks.length;
    if (count === 0) return;
    const planId = editingPlan?.id ?? `custom-${Date.now()}`;
    const plan: WorkoutPlan = {
      id: planId,
      name: name.trim(),
      description:
        description.trim() ||
        `${groups.join(' · ')} · ${count} exercise${count === 1 ? '' : 's'}`,
      isCustom: true,
      daysPerWeek: 1,
      exercises: picks.picks.map((p) => ({
        exerciseId: p.id,
        name: p.name,
        sets: p.sets,
        targetReps: p.reps,
      })),
    };
    saveCustomPlan(plan); // overwrites in place when editing (same id)
    if (weekday != null) assignToDay(weekday, planId);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // From the schedule flow, return there; otherwise show the orientation.
    if (weekday != null) router.replace('/train/schedule');
    else router.replace(`/train/orientation?planId=${planId}&fresh=1`);
  };

  const inGroups =
    groups.length === 0
      ? []
      : library.filter((e) => groups.some((g) => exerciseMatchesGroup(e, g)));
  const selectedCount = picks.picks.length;
  const canContinue = name.trim().length > 0 && groups.length > 0;

  const headerTitle = editingPlan
    ? 'Edit workout'
    : weekday != null
      ? `${WEEKDAYS[weekday]} workout`
      : step === 1
        ? 'New workout'
        : name.trim() || 'Pick exercises';

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title={headerTitle} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        {step === 1 ? (
          <>
            <ScrollView
              contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.sm }}
              keyboardShouldPersistTaps="handled"
            >
              <Field
                label="Workout name"
                value={name}
                onChangeText={setName}
                placeholder="e.g. Beach Season Upper"
                autoCapitalize="words"
                autoFocus
              />
              <Field
                label="Description (optional)"
                value={description}
                onChangeText={setDescription}
                placeholder="What is this workout for?"
                containerStyle={{ marginTop: spacing.lg }}
              />
              <Text style={[type.footnote, { fontWeight: '600', marginTop: spacing.xl, marginBottom: 8 }]}>
                Muscle groups
              </Text>
              <View style={styles.chips}>
                {muscleGroupNames.map((group) => {
                  const active = groups.includes(group);
                  return (
                    <Pressable key={group} onPress={() => toggleGroup(group)}>
                      <Text style={[styles.chip, active && styles.chipActive]}>{group}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>
            <View style={{ padding: spacing.xl, paddingTop: spacing.sm }}>
              <Button
                label="Choose exercises"
                icon="arrow-forward"
                onPress={canContinue ? () => setStep(2) : undefined}
              />
            </View>
          </>
        ) : (
          <>
            <ScrollView
              contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.sm, paddingBottom: 24 }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.stepHeader}>
                <Text style={[type.subhead, { flex: 1 }]}>
                  Recommended for {groups.join(' · ')}
                </Text>
                {selectedCount > 0 && (
                  <Text style={[type.footnote, { color: colors.primary }]}>
                    {selectedCount} selected
                  </Text>
                )}
              </View>

              {inGroups.map((exercise) => {
                const picked = picks.has(exercise.id);
                return (
                  <View key={exercise.id} style={{ marginBottom: 10 }}>
                    <GlassCard onPress={() => toggleExercise(exercise.id, exercise.name)}>
                      <View style={styles.exerciseRow}>
                        <Ionicons
                          name={picked ? 'checkmark-circle' : 'ellipse-outline'}
                          size={24}
                          color={picked ? colors.primary : colors.textTertiary}
                        />
                        <View style={{ flex: 1 }}>
                          <Text style={type.headline}>{exercise.name}</Text>
                          {exercise.isCustom && (
                            <Text style={[type.caption, { color: colors.primary }]}>
                              Your exercise
                            </Text>
                          )}
                        </View>
                        {!!exercise.equipment && (
                          <Text style={type.footnote}>{exercise.equipment}</Text>
                        )}
                      </View>
                    </GlassCard>
                  </View>
                );
              })}

              <Pressable onPress={() => router.push('/train/new-exercise')}>
                <View style={styles.addCustom}>
                  <Ionicons name="add-circle-outline" size={22} color={colors.primary} />
                  <Text style={[type.subhead, { color: colors.text }]}>
                    Can't find it? Add your own exercise
                  </Text>
                </View>
              </Pressable>

              {selectedCount > 0 && (
                <View style={{ marginTop: spacing.xxl }}>
                  <Text style={[type.title3, { marginBottom: spacing.md }]}>Your workout</Text>
                  <WorkoutPicks
                    picks={picks.picks}
                    onSets={picks.setSets}
                    onReps={picks.setReps}
                    onMove={picks.move}
                    onRemove={picks.remove}
                  />
                </View>
              )}
            </ScrollView>
            <View style={{ padding: spacing.xl, paddingTop: spacing.sm, flexDirection: 'row', gap: 10 }}>
              <View style={{ width: 110 }}>
                <Button label="Back" variant="glass" onPress={() => setStep(1)} />
              </View>
              <View style={{ flex: 1 }}>
                <Button
                  label={
                    selectedCount === 0
                      ? 'Pick exercises'
                      : weekday != null
                        ? `Save to ${WEEKDAYS[weekday]} (${selectedCount})`
                        : editingPlan
                          ? `Save changes (${selectedCount})`
                          : `Save workout (${selectedCount})`
                  }
                  icon="bookmark"
                  onPress={selectedCount === 0 ? undefined : save}
                />
              </View>
            </View>
          </>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    color: colors.textSecondary,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 14,
    fontWeight: '600',
    overflow: 'hidden',
  },
  chipActive: { color: '#fff', backgroundColor: colors.primary },
  stepHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  exerciseRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  addCustom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderStyle: 'dashed',
    marginTop: 4,
  },
});
