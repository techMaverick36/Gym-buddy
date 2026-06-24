import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { GlassCard } from '@/components/GlassCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { progressionAdvice } from '@/logic/progression';
import {
  SetRef,
  dayLabel,
  exerciseDayLogs,
  setTimeLabel,
  summarizeDay,
} from '@/logic/workoutLog';
import { useProfileStore } from '@/stores/profile';
import { useExerciseLibrary } from '@/stores/program';
import { useSessionStore } from '@/stores/session';
import { colors, radius, spacing, type } from '@/theme';

const toneColor = {
  push: colors.primary,
  hold: colors.amber,
  celebrate: colors.green,
} as const;

const toneSoft = {
  push: colors.primarySoft,
  hold: colors.amberSoft,
  celebrate: colors.greenSoft,
} as const;

const formatKg = (kg: number) => (Number.isInteger(kg) ? `${kg}` : kg.toFixed(2));

const CHART_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const shortDay = (date: string) => {
  const d = new Date(`${date}T12:00:00`);
  return `${d.getDate()} ${CHART_MONTHS[d.getMonth()]}`;
};

/** null = closed; 'add' = new set; a SetRef = editing that set. */
type Editing = null | 'add' | SetRef;

/**
 * Every set ever logged for one exercise, grouped by day (newest first),
 * with a latest-vs-previous comparison on top. Sets can be edited, deleted,
 * and added right here — the log is the source of truth, so all stats
 * (volume, history, day comparisons) follow the correction.
 */
export default function ExerciseLog() {
  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>();
  const history = useSessionStore((s) => s.history);
  const updateLoggedSet = useSessionStore((s) => s.updateLoggedSet);
  const deleteLoggedSet = useSessionStore((s) => s.deleteLoggedSet);
  const addManualSet = useSessionStore((s) => s.addManualSet);
  const library = useExerciseLibrary();
  const goal = useProfileStore((s) => s.profile?.goal);

  const exercise = library.find((e) => e.id === id);
  const title = exercise?.name ?? name ?? 'Exercise';
  const days = useMemo(() => exerciseDayLogs(history, id ?? ''), [history, id]);

  const latest = days[0] ? summarizeDay(days[0]) : null;
  const previous = days[1] ? summarizeDay(days[1]) : null;

  // Volume-per-session trend (oldest → newest, last 8) for the progress graph.
  const chart = useMemo(() => {
    const pts = days
      .slice(0, 8)
      .reverse()
      .map((d) => ({ date: d.date, volume: summarizeDay(d).volumeKg }));
    const max = Math.max(1, ...pts.map((p) => p.volume));
    return { pts, max };
  }, [days]);

  const advice = useMemo(
    () =>
      progressionAdvice({
        goal,
        isCompound: (exercise?.muscleGroups.length ?? 1) >= 2,
        latest: days[0] ?? null,
        previous: days[1] ?? null,
      }),
    [goal, exercise, days],
  );

  const [editing, setEditing] = useState<Editing>(null);
  const [reps, setReps] = useState('');
  const [weight, setWeight] = useState('');

  const lastSet = days[0]?.sets[days[0].sets.length - 1]?.set;

  const openEdit = (ref: SetRef) => {
    setEditing(ref);
    setReps(`${ref.set.reps}`);
    setWeight(ref.set.weightKg ? `${ref.set.weightKg}` : '');
  };

  const openAdd = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditing('add');
    // Sensible defaults: repeat the most recent set.
    setReps(lastSet ? `${lastSet.reps}` : '10');
    setWeight(lastSet?.weightKg ? `${lastSet.weightKg}` : '');
  };

  const save = () => {
    const repsValue = parseInt(reps, 10);
    const weightValue = parseFloat(weight) || 0;
    if (!repsValue || repsValue < 1) {
      Alert.alert('Reps needed', 'Enter at least 1 rep, mukwano.');
      return;
    }
    if (editing === 'add') {
      addManualSet(id ?? '', title, repsValue, weightValue);
    } else if (editing) {
      updateLoggedSet(editing.sessionId, id ?? '', editing.setIndex, {
        reps: repsValue,
        weightKg: weightValue,
      });
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setEditing(null);
  };

  const confirmDelete = () => {
    if (!editing || editing === 'add') return;
    const ref = editing;
    Alert.alert('Delete this set?', `${ref.set.reps} reps × ${formatKg(ref.set.weightKg)} kg`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteLoggedSet(ref.sessionId, id ?? '', ref.setIndex);
          setEditing(null);
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title={title} />
      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.sm, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {days.length === 0 ? (
          <GlassCard>
            <Text style={type.headline}>No sets logged yet</Text>
            <Text style={[type.footnote, { marginTop: 6 }]}>
              Finish a workout with this exercise — or tap + to log a set now — and it lands
              here, dated, so you can watch the numbers climb.
            </Text>
          </GlassCard>
        ) : (
          <>
            {/* ── Compared to previous ── */}
            {latest && previous && (
              <GlassCard style={{ marginBottom: spacing.lg }}>
                <View style={styles.compareHeader}>
                  <Ionicons name="swap-horizontal" size={15} color={colors.textSecondary} />
                  <Text style={[type.caption, { letterSpacing: 0.5 }]}>
                    COMPARED TO PREVIOUS
                  </Text>
                </View>
                <View style={styles.compareGrid}>
                  <CompareStat label="Sets" now={latest.sets} prev={previous.sets} />
                  <CompareStat label="Reps" now={latest.reps} prev={previous.reps} />
                  <CompareStat
                    label="Volume (kg)"
                    now={latest.volumeKg}
                    prev={previous.volumeKg}
                  />
                  <CompareStat
                    label="kg/rep"
                    now={latest.kgPerRep}
                    prev={previous.kgPerRep}
                  />
                </View>
              </GlassCard>
            )}

            {/* ── Progress graph: volume per session ── */}
            {days.length >= 2 && (
              <GlassCard style={{ marginBottom: spacing.lg }}>
                <Text style={[type.caption, { letterSpacing: 0.5, marginBottom: spacing.md }]}>
                  PROGRESS · VOLUME PER SESSION (KG)
                </Text>
                <View style={styles.chart}>
                  {chart.pts.map((p, i) => {
                    const isLast = i === chart.pts.length - 1;
                    const h = Math.max(4, Math.round((p.volume / chart.max) * 92));
                    return (
                      <View key={p.date} style={styles.barCol}>
                        <Text style={styles.barVal} numberOfLines={1}>
                          {Math.round(p.volume)}
                        </Text>
                        <View
                          style={[
                            styles.bar,
                            { height: h, backgroundColor: isLast ? colors.primary : colors.primarySoft },
                          ]}
                        />
                        <Text style={styles.barLabel} numberOfLines={1}>
                          {shortDay(p.date)}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </GlassCard>
            )}

            {/* ── Coach's progression call ── */}
            {advice && (
              <GlassCard style={{ marginBottom: spacing.lg }}>
                <View style={styles.adviceHeader}>
                  <View
                    style={[styles.adviceIcon, { backgroundColor: toneSoft[advice.tone] }]}
                  >
                    <Ionicons name={advice.icon} size={20} color={toneColor[advice.tone]} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[type.caption, { color: toneColor[advice.tone] }]}>
                      COACH'S CALL
                    </Text>
                    <Text style={[type.headline, { marginTop: 1 }]}>{advice.headline}</Text>
                  </View>
                </View>
                <Text style={[type.subhead, { color: colors.text, marginTop: spacing.md }]}>
                  {advice.detail}
                </Text>
              </GlassCard>
            )}

            {/* ── Day sections ── */}
            {days.map((day) => (
              <View key={day.date} style={{ marginBottom: spacing.lg }}>
                <Text style={[type.title3, { marginBottom: spacing.sm }]}>
                  {dayLabel(day.date)}
                </Text>
                <GlassCard padding={0}>
                  {day.sets.map((ref, i) => {
                    const time = setTimeLabel(ref.set);
                    return (
                      <Pressable
                        key={`${ref.sessionId}-${ref.setIndex}`}
                        onPress={() => openEdit(ref)}
                        style={({ pressed }) => [
                          styles.setRow,
                          i > 0 && styles.divider,
                          pressed && { opacity: 0.7 },
                        ]}
                      >
                        <Text style={[type.footnote, styles.setIndex]}>{i + 1}</Text>
                        <Text style={[type.footnote, { width: 52 }]}>{time ?? '—'}</Text>
                        <View style={{ flex: 1 }} />
                        <Text style={styles.reps}>
                          {ref.set.reps} <Text style={styles.unit}>rep</Text>
                        </Text>
                        <Text style={styles.weight}>
                          {formatKg(ref.set.weightKg)} <Text style={styles.unit}>kg</Text>
                        </Text>
                        <Ionicons
                          name="chevron-forward"
                          size={14}
                          color={colors.textTertiary}
                        />
                      </Pressable>
                    );
                  })}
                </GlassCard>
              </View>
            ))}
          </>
        )}
      </ScrollView>

      {/* ── Add set ── */}
      <Pressable
        onPress={openAdd}
        style={({ pressed }) => [styles.fab, pressed && { transform: [{ scale: 0.94 }] }]}
      >
        <Ionicons name="add" size={34} color="#fff" />
      </Pressable>

      {/* ── Edit / add sheet ── */}
      <Modal
        visible={editing !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setEditing(null)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.sheetBackdrop}
        >
          <Pressable style={{ flex: 1 }} onPress={() => setEditing(null)} />
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Pressable onPress={() => setEditing(null)} hitSlop={10}>
                <Text style={[type.body, { color: colors.textSecondary }]}>Cancel</Text>
              </Pressable>
              <Text style={type.headline}>{editing === 'add' ? 'Add set' : 'Edit set'}</Text>
              <Pressable onPress={save} hitSlop={10}>
                <View style={styles.saveCheck}>
                  <Ionicons name="checkmark" size={22} color="#fff" />
                </View>
              </Pressable>
            </View>

            <View style={styles.fieldRow}>
              <TextInput
                style={styles.fieldInput}
                value={reps}
                onChangeText={setReps}
                keyboardType="number-pad"
                returnKeyType="done"
                autoFocus
                selectTextOnFocus
              />
              <Text style={[type.subhead, styles.fieldLabel]}>Repetitions</Text>
            </View>
            <View style={[styles.fieldRow, { marginTop: spacing.sm }]}>
              <TextInput
                style={styles.fieldInput}
                value={weight}
                onChangeText={setWeight}
                keyboardType="decimal-pad"
                returnKeyType="done"
                placeholder="0"
                placeholderTextColor={colors.textTertiary}
                selectTextOnFocus
              />
              <Text style={[type.subhead, styles.fieldLabel]}>Weight (kg)</Text>
            </View>

            {editing !== 'add' && editing !== null && (
              <>
                {!!setTimeLabel(editing.set) && (
                  <Text style={[type.footnote, { marginTop: spacing.md }]}>
                    Logged at {setTimeLabel(editing.set)}
                  </Text>
                )}
                <Pressable onPress={confirmDelete} style={styles.deleteRow}>
                  <Ionicons name="trash-outline" size={19} color={colors.red} />
                  <Text style={[type.body, { color: colors.red }]}>Delete set</Text>
                </Pressable>
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

/** Compact for the comparison grid: integers, ≤1 dp, no long decimals. */
const compact = (n: number) =>
  Number.isInteger(n) ? `${n}` : `${Math.round(n * 10) / 10}`;

function CompareStat({ label, now, prev }: { label: string; now: number; prev: number }) {
  const delta = now - prev;
  const flat = delta === 0;
  const up = delta > 0;
  const tone = flat ? colors.textSecondary : up ? colors.green : colors.red;
  const pct = prev !== 0 ? Math.abs((delta / prev) * 100) : null;
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel} numberOfLines={1}>
        {label}
      </Text>
      <Text style={styles.statValue} numberOfLines={1}>
        {compact(now)}
      </Text>
      <Text style={[styles.statDelta, { color: tone }]} numberOfLines={1}>
        {flat ? '—' : `${up ? '▲' : '▼'} ${compact(Math.abs(delta))}`}
        {!flat && pct !== null ? ` · ${pct.toFixed(0)}%` : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  compareHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.md,
  },
  adviceHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  adviceIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compareGrid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.md },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 128,
    gap: 6,
  },
  barCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4 },
  bar: { width: '68%', borderRadius: 4, minHeight: 4 },
  barVal: { fontSize: 10, color: colors.textSecondary },
  barLabel: { fontSize: 10, color: colors.textTertiary },
  stat: { width: '50%', paddingRight: 12 },
  statLabel: { fontSize: 12, color: colors.textTertiary },
  statValue: { fontSize: 19, fontWeight: '700', color: colors.text, marginTop: 1 },
  statDelta: { fontSize: 12, fontWeight: '600', marginTop: 1 },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: spacing.lg,
    paddingVertical: 13,
  },
  divider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.hairline,
  },
  setIndex: { width: 16, color: colors.textTertiary },
  reps: { color: colors.green, fontSize: 17, fontWeight: '700' },
  weight: {
    color: colors.amber,
    fontSize: 17,
    fontWeight: '700',
    width: 92,
    textAlign: 'right',
  },
  unit: { fontSize: 12, fontWeight: '500', color: colors.textSecondary },
  fab: {
    position: 'absolute',
    bottom: 28,
    alignSelf: 'center',
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  sheetBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
    padding: spacing.xl,
    paddingBottom: 40,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  saveCheck: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.control,
    paddingHorizontal: 14,
  },
  fieldInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  fieldLabel: { color: colors.textSecondary },
  deleteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: spacing.xl,
    backgroundColor: colors.redSoft,
    borderRadius: radius.control,
    padding: spacing.lg,
  },
});
