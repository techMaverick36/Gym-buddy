import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { StreakChip } from '@/components/Bits';
import { Button } from '@/components/Button';
import { CoachCard } from '@/components/CoachCard';
import { GlassCard } from '@/components/GlassCard';
import { referralLink } from '@/lib/links';
import { useProfileStore } from '@/stores/profile';
import { useProgramStore } from '@/stores/program';
import { useSessionStore } from '@/stores/session';
import { colors, spacing, type } from '@/theme';

const formatDuration = (totalSeconds: number) => {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const formatVolume = (kg: number) =>
  kg >= 1000 ? `${(kg / 1000).toFixed(1)}k kg` : `${Math.round(kg)} kg`;

const formatKg = (kg: number) => (Number.isInteger(kg) ? `${kg}` : kg.toFixed(1));

/** Post-workout summary, reading the result published by complete(). */
export default function WorkoutComplete() {
  const router = useRouter();
  const result = useSessionStore((s) => s.lastCompletion);
  const referralCode = useProfileStore((s) => s.profile?.referralCode);
  const todayPlan = useProgramStore((s) => s.todayPlan);
  const customPlans = useProgramStore((s) => s.customPlans);
  const saveCustomPlan = useProgramStore((s) => s.saveCustomPlan);
  const [saved, setSaved] = useState(false);

  const session = result?.session;

  // One-off workouts (quick start / unsaved builder runs) can be kept after
  // the session — "that was a good one, save it."
  const offerSave =
    !!todayPlan &&
    session?.planId === todayPlan.id &&
    todayPlan.isCustom === true &&
    !customPlans.some((p) => p.id === todayPlan.id);

  const keepWorkout = () => {
    if (!todayPlan) return;
    saveCustomPlan(todayPlan);
    setSaved(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };
  const totalSets =
    session?.exercises.reduce((n, e) => n + e.sets.length, 0) ?? 0;
  const volume =
    session?.exercises.reduce(
      (n, e) => n + e.sets.reduce((m, s) => m + s.reps * s.weightKg, 0),
      0,
    ) ?? 0;
  const streakDays = result?.streak.current ?? 1;

  const shareStreak = () => {
    const link = referralLink(referralCode);
    Share.share({
      message: `🔥 I've trained ${streakDays} ${streakDays === 1 ? 'day' : 'days'} in a row on Gym Buddy! Tukola — train with me: ${link}`,
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.trophy}>
          <Ionicons name="trophy" size={42} color={colors.green} />
        </View>
        <Text style={[type.title1, { textAlign: 'center', marginTop: spacing.xl }]}>
          Workout complete!
        </Text>
        {session && (
          <Text style={[type.subhead, { textAlign: 'center', marginTop: 6 }]}>
            {formatDuration(session.durationSeconds)} · {totalSets} sets · {formatVolume(volume)}
          </Text>
        )}

        <View style={{ marginTop: spacing.xl }}>
          <StreakChip days={streakDays} />
        </View>

        <View style={{ marginTop: spacing.xl }}>
          <CoachCard
            message={result?.coachMessage ?? 'Tukola! Session logged, mukwano.'}
          />
        </View>

        {result && result.newPRs.length > 0 && (
          <View style={{ marginTop: spacing.xxl }}>
            <Text style={[type.title3, { marginBottom: spacing.md }]}>
              New personal records
            </Text>
            {result.newPRs.map((pr) => (
              <View key={pr.exerciseId} style={{ marginBottom: 10 }}>
                <GlassCard>
                  <View style={styles.prRow}>
                    <Ionicons name="trending-up" size={20} color={colors.amber} />
                    <Text style={[type.headline, { flex: 1 }]}>{pr.exerciseName}</Text>
                    <Text style={[type.body, { color: colors.amber, fontWeight: '600' }]}>
                      {formatKg(pr.weightKg)} kg × {pr.reps}
                    </Text>
                  </View>
                </GlassCard>
              </View>
            ))}
          </View>
        )}

        {(offerSave || saved) && (
          <View style={styles.saveOffer}>
            <Ionicons
              name={saved ? 'checkmark-circle' : 'bookmark-outline'}
              size={20}
              color={saved ? colors.green : colors.primary}
            />
            <Text style={[type.subhead, { color: colors.text, flex: 1 }]}>
              {saved
                ? `Saved — find it under My workouts.`
                : 'Good session? Keep this workout for next time.'}
            </Text>
            {!saved && (
              <Text style={styles.saveAction} onPress={keepWorkout}>
                Save
              </Text>
            )}
          </View>
        )}

        <Button
          label="Share your streak"
          icon="share-outline"
          variant="glass"
          style={{ marginTop: spacing.xl }}
          onPress={shareStreak}
        />
        <Button
          label="Back to home"
          style={{ marginTop: spacing.md }}
          onPress={() => router.replace('/(tabs)')}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  trophy: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: colors.greenSoft,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
  prRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  saveOffer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 16,
    padding: spacing.lg,
    marginTop: spacing.xxl,
  },
  saveAction: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '700',
    paddingHorizontal: 6,
  },
});
