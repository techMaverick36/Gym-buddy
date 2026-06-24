import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Stack, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { GlassCard } from '@/components/GlassCard';
import { exerciseCatalogue } from '@/data/exercises';
import {
  cancelRestNotifications,
  ensureNotificationPermission,
  scheduleRestNotifications,
} from '@/logic/restNotifications';
import { useExerciseLibrary, useProgramStore } from '@/stores/program';
import { useSessionStore } from '@/stores/session';
import { useSettingsStore } from '@/stores/settings';
import { colors, radius, spacing, type } from '@/theme';
import { dayKey, todayKey } from '@/types';

/** Rest between sets: 2.5 min, or 3 min after a compound (multi-muscle) lift. */
const REST_SECONDS = 150;
const REST_SECONDS_COMPOUND = 180;
/** Below this, finishing early gets the coach's "we just started" challenge. */
const MIN_WORKOUT_SECONDS = 20 * 60;

interface SetUI {
  weight: string;
  reps: string;
  done: boolean;
}

interface ExerciseUI {
  exerciseId: string;
  name: string;
  targetReps: number;
  sets: SetUI[];
}

const formatClock = (totalSeconds: number) => {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

/**
 * The live workout: session clock, set logging into the session store
 * (persisted — a killed app resumes), rest countdown, and completion.
 */
export default function ActiveWorkout() {
  const router = useRouter();
  const todayPlan = useProgramStore((s) => s.todayPlan);
  const library = useExerciseLibrary();
  // Rest-over pings are coach messages — respect that toggle in Settings.
  const restAlertsEnabled = useSettingsStore((s) => s.notifications.coachMessages);
  const { start, complete, abandon, setExerciseSets } = useSessionStore.getState();

  // Seed once: build the set rows from the plan prescription, prefilled with
  // any logged sets from a resumable session. We only READ the session here
  // (no store mutation during render); `start()` is called in an effect below.
  const [state] = useState(() => {
    const existing = useSessionStore.getState().session;
    // Ignore a stale (previous-day) session — it'll be replaced on start().
    const session =
      existing && dayKey(existing.startedAt) === todayKey() ? existing : null;
    const logged = new Map((session?.exercises ?? []).map((e) => [e.exerciseId, e.sets]));

    const prescription =
      todayPlan && todayPlan.exercises.length > 0
        ? todayPlan.exercises
        : exerciseCatalogue.slice(0, 4).map((e) => ({
            exerciseId: e.id,
            name: e.name,
            sets: 3,
            targetReps: 10,
          }));

    // Order: anything already trained in this (resumed) session first, in the
    // order they hit it; otherwise the plan's own order — which the user now
    // controls by dragging exercises on the workout page.
    const trainedThisSession = session?.exercises.map((e) => e.exerciseId) ?? [];
    const rank = (id: string, planIndex: number) => {
      const t = trainedThisSession.indexOf(id);
      return t >= 0 ? t : 1_000 + planIndex;
    };
    const ordered = prescription
      .map((p, planIndex) => ({ p, rank: rank(p.exerciseId, planIndex) }))
      .sort((a, b) => a.rank - b.rank)
      .map((x) => x.p);

    const exercises: ExerciseUI[] = ordered.map((p) => {
      const done = logged.get(p.exerciseId) ?? [];
      const count = Math.max(p.sets, done.length);
      // Bodyweight moves default to 0 kg so the weight field isn't "missing".
      const bodyweight = library.find((e) => e.id === p.exerciseId)?.equipment === 'bodyweight';
      return {
        exerciseId: p.exerciseId,
        name: p.name,
        targetReps: p.targetReps,
        sets: Array.from({ length: count }, (_, i) => {
          const log = done[i];
          return log
            ? { weight: `${log.weightKg}`, reps: `${log.reps}`, done: true }
            : { weight: bodyweight ? '0' : '', reps: `${p.targetReps}`, done: false };
        }),
      };
    });

    // Resuming = the session already had logged sets when we opened it. The
    // "next" exercise is the first one not fully done — where they left off.
    const resumed = trainedThisSession.length > 0;
    const resumeNextIndex = exercises.findIndex((e) => e.sets.some((s) => !s.done));

    return {
      title: session?.planName ?? todayPlan?.name ?? 'Workout',
      startedAt: session?.startedAt ?? new Date().toISOString(),
      exercises,
      resumed,
      resumeNextIndex: resumeNextIndex < 0 ? 0 : resumeNextIndex,
    };
  });

  // Create/resume the persisted session AFTER render (start() may set() the
  // store — never do that during render). For a resumed today-session this is
  // a no-op; for a fresh/stale one it creates a new session.
  useEffect(() => {
    start(todayPlan);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [exercises, setExercises] = useState<ExerciseUI[]>(state.exercises);
  const [elapsed, setElapsed] = useState(() =>
    Math.max(0, Math.floor((Date.now() - new Date(state.startedAt).getTime()) / 1000)),
  );
  const [rest, setRest] = useState<{ left: number; total: number } | null>(null);
  const [finishing, setFinishing] = useState(false);
  const restNotifIds = useRef<string[]>([]);

  // Scroll the resumed user straight to where they left off.
  const scrollRef = useRef<ScrollView>(null);
  const cardY = useRef<Record<number, number>>({});
  const didAutoScroll = useRef(false);

  // The live "up next" cursor: first exercise with an unfinished set. Shown
  // only once the workout is in progress, so a fresh start stays clean.
  const anyDone = exercises.some((e) => e.sets.some((s) => s.done));
  const nextIndex = exercises.findIndex((e) => e.sets.some((s) => !s.done));
  const showCursor = anyDone && nextIndex >= 0;

  useEffect(() => {
    if (didAutoScroll.current || !state.resumed) return;
    const target = state.resumeNextIndex;
    const t = setTimeout(() => {
      const y = cardY.current[target];
      if (y != null) scrollRef.current?.scrollTo({ y: Math.max(0, y - 12), animated: true });
      didAutoScroll.current = true;
    }, 350);
    return () => clearTimeout(t);
  }, [state.resumed, state.resumeNextIndex]);

  // Ask once so the rest-over ping can reach a pocketed phone — only if the
  // user hasn't turned coach messages off.
  useEffect(() => {
    if (restAlertsEnabled) ensureNotificationPermission();
  }, [restAlertsEnabled]);

  // Session clock + rest countdown share one ticker. When rest runs out in
  // the foreground, buzz and show the coach line (the OS notification covers
  // the backgrounded case).
  useEffect(() => {
    const ticker = setInterval(() => {
      setElapsed((e) => e + 1);
      setRest((r) => {
        if (r == null) return null;
        if (r.left > 1) return { ...r, left: r.left - 1 };
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        return null;
      });
    }, 1000);
    return () => clearInterval(ticker);
  }, []);

  const clearRest = (cancelPings: boolean) => {
    setRest(null);
    if (cancelPings) {
      cancelRestNotifications(restNotifIds.current);
      restNotifIds.current = [];
    }
  };

  const updateSet = (exIndex: number, setIndex: number, patch: Partial<SetUI>) =>
    setExercises((prev) =>
      prev.map((ex, i) =>
        i === exIndex
          ? { ...ex, sets: ex.sets.map((s, j) => (j === setIndex ? { ...s, ...patch } : s)) }
          : ex,
      ),
    );

  // Push an exercise's currently-checked sets to the store — the live screen
  // is the source of truth, so add/remove/edit all flow through here.
  const syncExercise = (exercise: ExerciseUI) => {
    const doneSets = exercise.sets
      .filter((s) => s.done)
      .map((s) => ({
        reps: parseInt(s.reps, 10) || exercise.targetReps,
        weightKg: parseFloat(s.weight) || 0,
      }));
    setExerciseSets(exercise.exerciseId, exercise.name, doneSets);
  };

  const toggleSet = (exIndex: number, setIndex: number) => {
    const set = exercises[exIndex].sets[setIndex];
    const nowDone = !set.done;

    // Don't let a set be checked off with a missing weight or reps —
    // that would log garbage. (Bodyweight sets are pre-filled with 0.)
    if (nowDone) {
      const repsOk = (parseInt(set.reps, 10) || 0) >= 1;
      const weightOk = set.weight.trim() !== '' && !Number.isNaN(parseFloat(set.weight));
      if (!repsOk || !weightOk) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        Alert.alert(
          'Finish the set first',
          !weightOk && !repsOk
            ? 'Enter the weight and reps before you tick it off.'
            : !weightOk
              ? 'Enter the weight for this set (use 0 for bodyweight).'
              : 'Enter the reps for this set.',
        );
        return;
      }
    }

    const updated = exercises.map((ex, i) =>
      i === exIndex
        ? { ...ex, sets: ex.sets.map((s, j) => (j === setIndex ? { ...s, done: nowDone } : s)) }
        : ex,
    );
    setExercises(updated);
    syncExercise(updated[exIndex]);

    if (!nowDone) return; // un-checking just removes it from the store
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Compound lifts (multi-muscle) earn the longer rest.
    const compound =
      (library.find((e) => e.id === exercises[exIndex].exerciseId)?.muscleGroups.length ?? 1) >= 2;
    const seconds = compound ? REST_SECONDS_COMPOUND : REST_SECONDS;
    setRest({ left: seconds, total: seconds });

    // Replace any pending pings (rest-over + the overstayed follow-up) with
    // ones for this rest window — unless coach messages are turned off, in
    // which case the in-app countdown + haptic carry it silently.
    cancelRestNotifications(restNotifIds.current);
    restNotifIds.current = [];
    if (restAlertsEnabled) {
      scheduleRestNotifications(seconds).then((ids) => {
        restNotifIds.current = ids;
      });
    }
  };

  // Append a fresh set row, defaulting its weight to the previous set's (or 0
  // for bodyweight moves so the field isn't "missing").
  const addSet = (exIndex: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExercises((prev) =>
      prev.map((ex, i) => {
        if (i !== exIndex) return ex;
        const bodyweight =
          library.find((e) => e.id === ex.exerciseId)?.equipment === 'bodyweight';
        const lastWeight = ex.sets[ex.sets.length - 1]?.weight;
        return {
          ...ex,
          sets: [
            ...ex.sets,
            {
              weight: lastWeight ?? (bodyweight ? '0' : ''),
              reps: `${ex.targetReps}`,
              done: false,
            },
          ],
        };
      }),
    );
  };

  const removeSet = (exIndex: number, setIndex: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const updated = exercises.map((ex, i) =>
      i === exIndex ? { ...ex, sets: ex.sets.filter((_, j) => j !== setIndex) } : ex,
    );
    setExercises(updated);
    syncExercise(updated[exIndex]); // re-sync in case a checked set was removed
  };

  const doFinish = () => {
    setFinishing(true);
    clearRest(true);
    // PRs are only awarded when every exercise is fully wrapped — closing an
    // incomplete workout still saves it (streak/history) but earns no records.
    const allComplete = exercises.every(
      (e) => e.sets.length > 0 && e.sets.every((s) => s.done),
    );
    complete(allComplete);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace('/workout/complete');
  };

  const finish = () => {
    if (finishing) return;
    const anyLogged = exercises.some((e) => e.sets.some((s) => s.done));
    if (!anyLogged) {
      Alert.alert('Not yet, mukwano', 'Log at least one set first, or quit the workout.');
      return;
    }
    // Under 20 minutes? The coach pushes back. Quitting here DISCARDS the
    // session — it's incomplete, so it must not be saved to history/progress.
    if (elapsed < MIN_WORKOUT_SECONDS) {
      Alert.alert(
        'Jawo Omuzannyo nawe Tubadde twakatandika',
        `Only ${Math.max(1, Math.floor(elapsed / 60))} minute${elapsed >= 120 ? 's' : ''} in — the muscles are just waking up. Stay for the full 20, boss? Quitting now deletes this session.`,
        [
          { text: 'Continue workout', style: 'cancel' },
          { text: 'Quit & delete', style: 'destructive', onPress: discardAndLeave },
        ],
      );
      return;
    }
    doFinish();
  };

  // Discard the in-progress session entirely — it never reaches history,
  // progress, or the backend (nothing is saved until `complete`).
  const discardAndLeave = () => {
    clearRest(true);
    abandon();
    router.back();
  };

  // Leave WITHOUT completing or discarding — the session persists, so Home
  // and Train show "Resume workout" (today only; stale sessions are pruned).
  const pauseAndLeave = () => {
    clearRest(true);
    router.back();
  };

  const onClose = () => {
    const anyLogged = exercises.some((e) => e.sets.some((s) => s.done));
    if (!anyLogged) {
      // Nothing logged — just drop it.
      discardAndLeave();
      return;
    }
    if (elapsed < MIN_WORKOUT_SECONDS) {
      // Under 20 min and unfinished → must be deleted, never saved.
      Alert.alert(
        'Quit workout?',
        "This session isn't finished — your logged sets will be deleted and won't count.",
        [
          { text: 'Keep going', style: 'cancel' },
          { text: 'Quit & delete', style: 'destructive', onPress: discardAndLeave },
        ],
      );
      return;
    }
    // Past 20 min with logged sets → keep it for the day so they can resume,
    // or finish and save now.
    Alert.alert(
      'Done for now?',
      "We'll keep your logged sets so you can resume this workout later today — or finish and save it now.",
      [
        { text: 'Keep training', style: 'cancel' },
        { text: 'Finish & save', onPress: doFinish },
        { text: 'Resume later', onPress: pauseAndLeave },
      ],
    );
  };

  return (
    <>
      <Stack.Screen options={{ gestureEnabled: false }} />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          {/* ── Header: quit · title · clock ── */}
          <View style={styles.header}>
            <Pressable onPress={onClose} hitSlop={12}>
              <Ionicons name="close" size={26} color={colors.textSecondary} />
            </Pressable>
            <Text style={[type.headline, { flex: 1 }]} numberOfLines={1}>
              {state.title}
            </Text>
            <View style={styles.clock}>
              <Ionicons name="time-outline" size={16} color={colors.text} />
              <Text style={type.headline}>{formatClock(elapsed)}</Text>
            </View>
          </View>

          <ScrollView
            ref={scrollRef}
            contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.sm, paddingBottom: 24 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {exercises.map((exercise, exIndex) => {
              const isNext = showCursor && exIndex === nextIndex;
              return (
              <View
                key={exercise.exerciseId}
                style={{ marginBottom: spacing.lg }}
                onLayout={(e) => {
                  cardY.current[exIndex] = e.nativeEvent.layout.y;
                }}
              >
                {isNext && (
                  <View style={styles.cursorBadge}>
                    <Ionicons name="arrow-forward-circle" size={15} color={colors.primary} />
                    <Text style={styles.cursorText}>
                      {anyDone ? 'Up next — pick up here' : 'Up next'}
                    </Text>
                  </View>
                )}
                <GlassCard style={isNext ? styles.cardNext : undefined}>
                  <View style={styles.exerciseHeader}>
                    <Text style={[type.headline, { flex: 1 }]}>{exercise.name}</Text>
                    <Text style={type.footnote}>target {exercise.targetReps} reps</Text>
                  </View>
                  {exercise.sets.map((set, setIndex) => (
                    <View key={setIndex} style={styles.setRow}>
                      <Pressable onPress={() => removeSet(exIndex, setIndex)} hitSlop={8}>
                        <Ionicons name="remove-circle-outline" size={20} color={colors.textTertiary} />
                      </Pressable>
                      <Text style={styles.setNumber}>{setIndex + 1}</Text>
                      <TextInput
                        style={[styles.input, set.done && styles.inputDone]}
                        value={set.weight}
                        onChangeText={(v) => updateSet(exIndex, setIndex, { weight: v })}
                        placeholder="kg"
                        placeholderTextColor={colors.textTertiary}
                        keyboardType="decimal-pad"
                        editable={!set.done}
                      />
                      <TextInput
                        style={[styles.input, set.done && styles.inputDone]}
                        value={set.reps}
                        onChangeText={(v) => updateSet(exIndex, setIndex, { reps: v })}
                        placeholder="reps"
                        placeholderTextColor={colors.textTertiary}
                        keyboardType="number-pad"
                        editable={!set.done}
                      />
                      <Pressable onPress={() => toggleSet(exIndex, setIndex)} hitSlop={8}>
                        <Ionicons
                          name={set.done ? 'checkmark-circle' : 'ellipse-outline'}
                          size={28}
                          color={set.done ? colors.green : colors.textTertiary}
                        />
                      </Pressable>
                    </View>
                  ))}
                  <Pressable onPress={() => addSet(exIndex)} style={styles.addSet} hitSlop={6}>
                    <Ionicons name="add-circle-outline" size={18} color={colors.primary} />
                    <Text style={[type.footnote, { color: colors.primary, fontWeight: '600' }]}>
                      Add set
                    </Text>
                  </Pressable>
                </GlassCard>
              </View>
              );
            })}
          </ScrollView>

          {/* ── Rest timer + complete ── */}
          {rest != null && (
            <View style={styles.rest}>
              <View
                style={[styles.restFill, { width: `${(rest.left / rest.total) * 100}%` }]}
              />
              <Text style={[type.headline, { fontSize: 15 }]}>
                Rest {formatClock(rest.left)}
              </Text>
              <Pressable onPress={() => clearRest(true)} hitSlop={10}>
                <Text style={[type.footnote, { color: colors.primary, fontWeight: '600' }]}>
                  Skip
                </Text>
              </Pressable>
            </View>
          )}
          <View style={{ padding: spacing.xl, paddingTop: spacing.md }}>
            <Button
              label={finishing ? 'Finishing…' : 'Complete workout'}
              icon="checkmark"
              loading={finishing}
              onPress={finish}
            />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: spacing.xl,
    paddingBottom: spacing.md,
  },
  clock: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  cursorBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 6,
    marginLeft: 2,
  },
  cursorText: { color: colors.primary, fontSize: 12, fontWeight: '700', letterSpacing: 0.3 },
  cardNext: { borderColor: colors.primary, borderWidth: 1 },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.md,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  setNumber: { color: colors.textTertiary, fontSize: 15, fontWeight: '700', width: 16, textAlign: 'center' },
  addSet: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    marginTop: 12,
    marginLeft: 28,
  },
  input: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.control,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
    textAlign: 'center',
  },
  inputDone: { opacity: 0.55 },
  rest: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: spacing.xl,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
    borderRadius: radius.control,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  restFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: colors.primarySoft,
  },
});
