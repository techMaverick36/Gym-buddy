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
  Switch,
  Text,
  View,
} from 'react-native';

import { Field } from '@/components/Bits';
import { Button } from '@/components/Button';
import { GlassCard } from '@/components/GlassCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { WorkoutPicks } from '@/components/WorkoutPicks';
import { exerciseMatchesGroup, muscleGroupNames } from '@/logic/muscleGroups';
import { usePicks } from '@/logic/usePicks';
import { useExerciseLibrary, useProgramStore } from '@/stores/program';
import { colors, spacing, type } from '@/theme';
import { Exercise, WorkoutPlan } from '@/types';

/**
 * Build a workout by muscle group: pick groups → tick exercises → tune the
 * editable "Your workout" list (reorder, remove, set sets/reps) → name it →
 * start as today's workout, optionally saved for reuse.
 */
export default function Build() {
  const router = useRouter();
  // Pre-fill a muscle group when pushed from elsewhere (e.g. Body page tiles).
  const { group } = useLocalSearchParams<{ group?: string }>();
  const library = useExerciseLibrary();
  const customExercises = useProgramStore((s) => s.customExercises);
  const { setTodayPlan, saveCustomPlan } = useProgramStore();

  const [groups, setGroups] = useState<string[]>(() =>
    group && muscleGroupNames.includes(group) ? [group] : [],
  );
  const picks = usePicks();
  const [name, setName] = useState('');
  const [saveForReuse, setSaveForReuse] = useState(false);

  const toggleGroup = (group: string) =>
    setGroups((g) => (g.includes(group) ? g.filter((x) => x !== group) : [...g, group]));

  // When the modal adds a custom exercise, auto-select it and make sure one
  // of its muscle groups is active so it's visible.
  const prevCustomCount = useRef(customExercises.length);
  useEffect(() => {
    if (customExercises.length > prevCustomCount.current) {
      const fresh = customExercises[customExercises.length - 1];
      picks.add(fresh.id, fresh.name);
      setGroups((g) => {
        if (g.some((x) => exerciseMatchesGroup(fresh, x))) return g;
        const home = muscleGroupNames.find((x) => exerciseMatchesGroup(fresh, x));
        return home ? [...g, home] : g;
      });
    }
    prevCustomCount.current = customExercises.length;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customExercises.length]);

  const toggle = (exercise: Exercise) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    picks.toggle(exercise.id, exercise.name);
  };

  const start = () => {
    if (picks.picks.length === 0) return;
    const count = picks.picks.length;
    const workoutName =
      name.trim() || (groups.length > 0 ? `${groups.join(' + ')} Day` : 'Custom Workout');
    const plan: WorkoutPlan = {
      id: `custom-${Date.now()}`,
      name: workoutName,
      description: `Custom · ${count} exercise${count === 1 ? '' : 's'}`,
      isCustom: true,
      daysPerWeek: 1,
      exercises: picks.picks.map((p) => ({
        exerciseId: p.id,
        name: p.name,
        sets: p.sets,
        targetReps: p.reps,
      })),
    };

    if (saveForReuse) saveCustomPlan(plan);
    setTodayPlan(plan);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace('/workout/active');
  };

  const inGroups =
    groups.length === 0
      ? []
      : library.filter((e) => groups.some((g) => exerciseMatchesGroup(e, g)));
  const selectedCount = picks.picks.length;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="Build a workout" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.sm, paddingBottom: 24 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={type.title3}>1. Which muscle groups today?</Text>
          <View style={[styles.groupChips, { marginTop: spacing.md }]}>
            {muscleGroupNames.map((g) => {
              const active = groups.includes(g);
              return (
                <Pressable key={g} onPress={() => toggleGroup(g)}>
                  <Text style={[styles.groupChip, active && styles.groupChipActive]}>{g}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.stepHeader}>
            <Text style={[type.title3, { flex: 1 }]}>2. Choose exercises</Text>
            {selectedCount > 0 && (
              <Text style={[type.footnote, { color: colors.primary }]}>
                {selectedCount} selected
              </Text>
            )}
          </View>

          {groups.length === 0 && (
            <Text style={[type.footnote, { marginBottom: spacing.md }]}>
              Select one or more muscle groups above — you can mix them.
            </Text>
          )}

          {inGroups.map((exercise) => {
            const picked = picks.has(exercise.id);
            return (
              <View key={exercise.id} style={{ marginBottom: 10 }}>
                <GlassCard onPress={() => toggle(exercise)}>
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
            <>
              <Text style={[type.title3, { marginTop: spacing.xxl, marginBottom: spacing.md }]}>
                3. Your workout
              </Text>
              <WorkoutPicks
                picks={picks.picks}
                onSets={picks.setSets}
                onReps={picks.setReps}
                onMove={picks.move}
                onRemove={picks.remove}
              />
            </>
          )}

          <Text style={[type.title3, { marginTop: spacing.xxl }]}>
            {selectedCount > 0 ? '4. Name it (optional)' : '3. Name it (optional)'}
          </Text>
          <Field
            label=""
            value={name}
            onChangeText={setName}
            placeholder={groups.length > 0 ? `${groups.join(' + ')} Day` : 'Custom Workout'}
            containerStyle={{ marginTop: -6 }}
          />
          <View style={styles.reuseRow}>
            <View style={{ flex: 1 }}>
              <Text style={type.body}>Save for reuse</Text>
              <Text style={type.footnote}>Keep this workout in your custom list</Text>
            </View>
            <Switch
              value={saveForReuse}
              onValueChange={setSaveForReuse}
              trackColor={{ true: colors.primary }}
            />
          </View>
        </ScrollView>
        <View style={{ padding: spacing.xl, paddingTop: spacing.sm }}>
          <Button
            label={
              selectedCount === 0
                ? 'Select exercises to start'
                : `Start workout (${selectedCount})`
            }
            icon="play"
            onPress={selectedCount === 0 ? undefined : start}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  groupChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  groupChip: {
    color: colors.textSecondary,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 100,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 14,
    fontWeight: '600',
    overflow: 'hidden',
  },
  groupChipActive: { color: '#fff', backgroundColor: colors.primary },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xxl,
    marginBottom: spacing.md,
  },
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
  reuseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: spacing.lg,
  },
});
