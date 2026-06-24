import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { GlassCard } from '@/components/GlassCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useSessionStore } from '@/stores/session';
import { colors, spacing, type } from '@/theme';
import { dayKey, WorkoutSession } from '@/types';

const title = (session: WorkoutSession) =>
  session.planName ?? session.exercises[0]?.name ?? 'Workout';

const sessionSets = (session: WorkoutSession) =>
  session.exercises.reduce((n, e) => n + e.sets.length, 0);

const sessionVolume = (session: WorkoutSession) =>
  session.exercises.reduce(
    (n, e) => n + e.sets.reduce((m, s) => m + s.reps * s.weightKg, 0),
    0,
  );

const when = (session: WorkoutSession) => {
  const date = new Date(session.startedAt);
  const now = new Date();
  const days = Math.floor(
    (new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() -
      new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()) /
      (24 * 3600 * 1000),
  );
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
};

const formatKg = (kg: number) => (Number.isInteger(kg) ? `${kg}` : kg.toFixed(1));
const formatVolume = (kg: number) =>
  kg >= 1000 ? `${(kg / 1000).toFixed(1)}k` : `${Math.round(kg)}`;

/** History — lifetime stats, a 14-day activity chart, expandable sessions. */
export default function History() {
  const history = useSessionStore((s) => s.history);
  const [openId, setOpenId] = useState<string | null>(null);

  const totals = useMemo(
    () => ({
      workouts: history.length,
      sets: history.reduce((n, h) => n + sessionSets(h), 0),
      volume: history.reduce((n, h) => n + sessionVolume(h), 0),
    }),
    [history],
  );

  // Minutes trained per day over the last 14 days, oldest → newest.
  const chart = useMemo(() => {
    const days = Array.from({ length: 14 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (13 - i));
      return { key: dayKey(d), day: d.getDay(), minutes: 0 };
    });
    const byKey = new Map(days.map((d) => [d.key, d]));
    for (const session of history) {
      const entry = byKey.get(dayKey(session.startedAt));
      if (entry) entry.minutes += session.durationSeconds / 60;
    }
    const max = Math.max(...days.map((d) => d.minutes), 1);
    return { days, max };
  }, [history]);

  return (
    <View style={styles.screen}>
      <ScreenHeader title="History" />
      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.sm, paddingBottom: 48 }}
        showsVerticalScrollIndicator={false}
      >
        {history.length === 0 ? (
          <View style={styles.empty}>
            <View style={styles.emptyBadge}>
              <Ionicons name="barbell" size={34} color={colors.primary} />
            </View>
            <Text style={[type.title3, { marginTop: 18 }]}>Your story starts here</Text>
            <Text style={[type.subhead, { marginTop: 6, textAlign: 'center' }]}>
              Every workout you complete is recorded on this page.{'\n'}Tukola — go log the
              first one!
            </Text>
          </View>
        ) : (
          <>
            {/* ── Lifetime totals ── */}
            <GlassCard>
              <Text style={[type.footnote, { marginBottom: spacing.md }]}>ALL TIME</Text>
              <View style={styles.totals}>
                <Total value={`${totals.workouts}`} label="Workouts" />
                <View style={styles.totalsDivider} />
                <Total value={`${totals.sets}`} label="Sets" />
                <View style={styles.totalsDivider} />
                <Total value={`${formatVolume(totals.volume)} kg`} label="Lifted" />
              </View>
            </GlassCard>

            {/* ── 14-day activity chart ── */}
            <GlassCard style={{ marginTop: spacing.lg }}>
              <Text style={[type.footnote, { marginBottom: spacing.md }]}>LAST 14 DAYS</Text>
              <View style={styles.chart}>
                {chart.days.map((d) => (
                  <View key={d.key} style={styles.chartCol}>
                    <View
                      style={[
                        styles.bar,
                        d.minutes > 0
                          ? {
                              height: Math.max(8, (d.minutes / chart.max) * 56),
                              backgroundColor: colors.primary,
                            }
                          : { height: 4, backgroundColor: 'rgba(255,255,255,0.14)' },
                      ]}
                    />
                    <Text style={styles.chartLabel}>{'SMTWTFS'[d.day]}</Text>
                  </View>
                ))}
              </View>
            </GlassCard>

            {/* ── Sessions ── */}
            <Text style={[type.title3, { marginTop: spacing.xxl, marginBottom: spacing.md }]}>
              Sessions
            </Text>
            {history.map((session) => {
              const expanded = openId === session.id;
              const volume = sessionVolume(session);
              return (
                <View key={session.id} style={{ marginBottom: 10 }}>
                  <GlassCard onPress={() => setOpenId(expanded ? null : session.id)}>
                    <View style={styles.row}>
                      <View style={styles.check}>
                        <Ionicons name="checkmark" size={20} color={colors.green} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={type.headline}>{title(session)}</Text>
                        <Text style={[type.footnote, { marginTop: 2 }]}>
                          {Math.round(session.durationSeconds / 60)} min ·{' '}
                          {sessionSets(session)} sets
                          {volume > 0 ? ` · ${formatVolume(volume)} kg` : ''}
                        </Text>
                      </View>
                      <View style={{ alignItems: 'flex-end', gap: 4 }}>
                        <Text style={type.footnote}>{when(session)}</Text>
                        <Ionicons
                          name={expanded ? 'chevron-up' : 'chevron-down'}
                          size={14}
                          color={colors.textTertiary}
                        />
                      </View>
                    </View>

                    {expanded && (
                      <View style={styles.breakdown}>
                        {session.exercises.length === 0 ? (
                          <Text style={type.footnote}>No sets were logged.</Text>
                        ) : (
                          session.exercises.map((exercise) => {
                            const best = exercise.sets.reduce(
                              (top, s) => (!top || s.weightKg > top.weightKg ? s : top),
                              exercise.sets[0],
                            );
                            return (
                              <View key={exercise.exerciseId} style={styles.exerciseRow}>
                                <Text
                                  style={[type.subhead, { color: colors.text, flex: 1 }]}
                                  numberOfLines={1}
                                >
                                  {exercise.name}
                                </Text>
                                <Text style={type.footnote}>
                                  {exercise.sets.length} set
                                  {exercise.sets.length === 1 ? '' : 's'}
                                  {best && best.weightKg > 0
                                    ? ` · best ${formatKg(best.weightKg)} kg × ${best.reps}`
                                    : ''}
                                </Text>
                              </View>
                            );
                          })
                        )}
                      </View>
                    )}
                  </GlassCard>
                </View>
              );
            })}
          </>
        )}
      </ScrollView>
    </View>
  );
}

function Total({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={type.title2}>{value}</Text>
      <Text style={[type.footnote, { marginTop: 2 }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  check: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.greenSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  totals: { flexDirection: 'row', alignItems: 'center' },
  totalsDivider: {
    width: StyleSheet.hairlineWidth,
    height: 34,
    backgroundColor: colors.hairline,
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 76,
  },
  chartCol: { alignItems: 'center', gap: 5, flex: 1 },
  bar: { width: 10, borderRadius: 5 },
  chartLabel: { fontSize: 9, color: colors.textTertiary, fontWeight: '600' },
  breakdown: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.hairline,
    gap: 8,
  },
  exerciseRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  empty: { alignItems: 'center', paddingVertical: 56 },
  emptyBadge: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
