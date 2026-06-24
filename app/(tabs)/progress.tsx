import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useRouter } from 'expo-router';

import { SectionHeader } from '@/components/Bits';
import { GlassCard } from '@/components/GlassCard';
import { referralLink } from '@/lib/links';
import { computeMuscleStatus } from '@/logic/body';
import { useExerciseLibrary } from '@/stores/program';
import { useProfileStore } from '@/stores/profile';
import { useSessionStore } from '@/stores/session';
import { colors, radius, spacing, TAB_BAR_CLEARANCE, type } from '@/theme';

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const formatKg = (kg: number) => (Number.isInteger(kg) ? `${kg} kg` : `${kg.toFixed(1)} kg`);

const whenLabel = (iso: string) => {
  const date = new Date(iso);
  const now = new Date();
  const days = Math.floor(
    (new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() -
      new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()) /
      (24 * 3600 * 1000),
  );
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 14) return 'Last week';
  return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
};

/** Progress — weekly consistency, streak (with share), PRs, body weight. */
export default function Progress() {
  const router = useRouter();
  const library = useExerciseLibrary();
  const streak = useSessionStore((s) => s.streak);
  const history = useSessionStore((s) => s.history);
  const prs = useSessionStore((s) => s.prs);
  const bodyweight = useSessionStore((s) => s.bodyweight);
  const logBodyWeight = useSessionStore((s) => s.logBodyWeight);
  const referralCode = useProfileStore((s) => s.profile?.referralCode);

  const [weight, setWeight] = useState('');

  // Which days of the current Mon–Sun week have a completed session.
  const week = useMemo(() => {
    const now = new Date();
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    monday.setDate(monday.getDate() - ((now.getDay() + 6) % 7));
    const days = Array(7).fill(false) as boolean[];
    for (const session of history) {
      const d = new Date(session.startedAt);
      const offset = Math.floor(
        (new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - monday.getTime()) /
          (24 * 3600 * 1000),
      );
      if (offset >= 0 && offset < 7) days[offset] = true;
    }
    return days;
  }, [history]);

  const completed = week.filter(Boolean).length;

  // Headline for the Body entry card: how much of the body is ready to train.
  const bodySummary = useMemo(() => {
    const statuses = computeMuscleStatus(history, library);
    const rested = statuses.filter((s) => s.state === 'rested').length;
    const recovering = statuses.length - rested;
    if (recovering === 0) return 'All muscles rested — ready to train';
    return `${rested} rested · ${recovering} recovering`;
  }, [history, library]);

  const shareStreak = () => {
    const link = referralLink(referralCode);
    Share.share({
      message: `🔥 I've trained ${streak.current} ${streak.current === 1 ? 'day' : 'days'} in a row on Gym Buddy! Tukola — train with me: ${link}`,
    });
  };

  const saveWeight = () => {
    const value = parseFloat(weight);
    if (!value || value < 20 || value > 500) return;
    logBodyWeight(value);
    setWeight('');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ padding: spacing.xl, paddingBottom: TAB_BAR_CLEARANCE }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={[type.largeTitle, { marginBottom: spacing.xl }]}>Progress</Text>

          {/* ── This week ── */}
          <GlassCard>
            <View style={styles.weekHeader}>
              <Text style={type.headline}>This week</Text>
              <Text style={[type.footnote, { color: colors.primary }]}>
                {completed} / 7 workouts
              </Text>
            </View>
            <View style={styles.dots}>
              {week.map((done, i) => (
                <View key={i} style={{ alignItems: 'center', gap: 6 }}>
                  <View style={[styles.dot, done && styles.dotDone]}>
                    {done && <Ionicons name="checkmark" size={15} color={colors.primary} />}
                  </View>
                  <Text
                    style={[
                      type.caption,
                      { color: done ? colors.primary : colors.textTertiary },
                    ]}
                  >
                    {DAY_LABELS[i]}
                  </Text>
                </View>
              ))}
            </View>
          </GlassCard>

          {/* ── Body status ── */}
          <View style={{ marginTop: spacing.lg }}>
            <GlassCard onPress={() => router.push('/body')}>
              <View style={styles.bodyRow}>
                <View style={styles.bodyIcon}>
                  <Ionicons name="body" size={24} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={type.title3}>Body</Text>
                  <Text style={[type.footnote, { marginTop: 2 }]}>{bodySummary}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
              </View>
            </GlassCard>
          </View>

          {/* ── Streak ── */}
          <View style={{ marginTop: spacing.lg }}>
            <GlassCard>
              <View style={styles.streakRow}>
                <View style={styles.flame}>
                  <Ionicons name="flame" size={26} color={colors.green} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={type.title3}>
                    {streak.current} day{streak.current === 1 ? '' : 's'} streak
                  </Text>
                  <Text style={[type.footnote, { marginTop: 2 }]}>
                    Best: {streak.longest} days
                  </Text>
                </View>
                <Pressable onPress={shareStreak} hitSlop={10}>
                  <Ionicons name="share-outline" size={21} color={colors.textSecondary} />
                </Pressable>
              </View>
            </GlassCard>
          </View>

          {/* ── Personal records ── */}
          <View style={{ marginTop: spacing.xxl }}>
            <SectionHeader title="Personal records" />
            {prs.length === 0 ? (
              <Text style={type.footnote}>Complete workouts to start setting records.</Text>
            ) : (
              prs.map((pr) => (
                <View key={pr.exerciseId} style={{ marginBottom: 10 }}>
                  <GlassCard>
                    <View style={styles.prRow}>
                      <View style={styles.prIcon}>
                        <Ionicons name="trending-up" size={17} color={colors.amber} />
                      </View>
                      <Text style={[type.headline, { flex: 1, fontSize: 16 }]}>
                        {pr.exerciseName}
                      </Text>
                      <Text style={[type.body, { color: colors.primary, fontWeight: '600' }]}>
                        {formatKg(pr.weightKg).replace(' kg', '')} kg × {pr.reps}
                      </Text>
                    </View>
                  </GlassCard>
                </View>
              ))
            )}
          </View>

          {/* ── Body weight ── */}
          <View style={{ marginTop: spacing.xl }}>
            <SectionHeader title="Body weight" />
            <GlassCard>
              <View style={styles.weighRow}>
                <TextInput
                  style={styles.weightInput}
                  value={weight}
                  onChangeText={setWeight}
                  placeholder="Log today (kg)"
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="decimal-pad"
                  returnKeyType="done"
                  onSubmitEditing={saveWeight}
                />
                <Pressable onPress={saveWeight} style={styles.saveBtn}>
                  <Text style={{ color: '#fff', fontWeight: '600', fontSize: 15 }}>Save</Text>
                </Pressable>
              </View>
            </GlassCard>
            {bodyweight.map((entry, i) => (
              <View key={i} style={styles.bwRow}>
                <Ionicons name="scale-outline" size={18} color={colors.textSecondary} />
                <Text style={[type.body, { flex: 1 }]}>{formatKg(entry.weightKg)}</Text>
                <Text style={type.footnote}>{whenLabel(entry.recordedAt)}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  weekHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.lg },
  dot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  bodyRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  bodyIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  flame: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.greenSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  prIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.amberSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weighRow: { flexDirection: 'row', gap: 10 },
  weightInput: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.control,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
  saveBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.control,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  bwRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.hairline,
  },
});
