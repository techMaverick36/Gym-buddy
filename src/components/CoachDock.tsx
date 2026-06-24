import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useProfileStore } from '../stores/profile';
import { useSessionStore } from '../stores/session';
import { colors, type } from '../theme';

const PUSH_LINES = [
  'Tukola — the iron is waiting 💪',
  'Consistency beats intensity. Show up.',
  'Small steps today, big lifts tomorrow.',
  'Kale — one more session this week?',
  'Your streak is your superpower 🔥',
];

const DONE_LINES = [
  'Gym tax paid for today. Respect 🫡',
  'Sweat now, shine later — done for today!',
  'Session banked. Recovery is training too.',
];

/**
 * The coach dock — a glass strip riding above the tab bar on every tab:
 * a motivating line from the Gym Rat + live streak and weekly progress.
 * Tapping it opens the Progress tab.
 */
export function CoachDock() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const streak = useSessionStore((s) => s.streak);
  const history = useSessionStore((s) => s.history);
  const completedToday = useSessionStore((s) => s.completedToday);
  const goal = useProfileStore((s) => s.profile?.daysPerWeek ?? 3);

  const doneToday = completedToday();

  // Workouts completed in the current Mon–Sun week.
  const weekCount = useMemo(() => {
    const now = new Date();
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    monday.setDate(monday.getDate() - ((now.getDay() + 6) % 7));
    const days = new Set<number>();
    for (const session of history) {
      const d = new Date(session.startedAt);
      const offset = Math.floor(
        (new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - monday.getTime()) /
          (24 * 3600 * 1000),
      );
      if (offset >= 0 && offset < 7) days.add(offset);
    }
    return days.size;
  }, [history]);

  // One line per day (stable through the day, fresh tomorrow).
  const line = useMemo(() => {
    const pool = doneToday ? DONE_LINES : PUSH_LINES;
    const dayOfYear = Math.floor(
      (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (24 * 3600 * 1000),
    );
    return pool[dayOfYear % pool.length];
  }, [doneToday]);

  const progress = Math.min(weekCount / goal, 1);

  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        router.navigate('/(tabs)/progress');
      }}
      style={[styles.wrap, { bottom: insets.bottom + 49 + 10 }]}
    >
      <View style={styles.pill}>
        <BlurView tint="dark" intensity={50} style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, styles.tint]} />
        <View style={styles.content}>
          {/* Coach line */}
          <Ionicons name="flash" size={14} color={colors.primary} />
          <Text style={styles.line} numberOfLines={1}>
            {line}
          </Text>

          {/* Streak */}
          <View style={styles.stat}>
            <Ionicons
              name="flame"
              size={13}
              color={streak.current > 0 ? colors.green : colors.textTertiary}
            />
            <Text
              style={[
                styles.statText,
                { color: streak.current > 0 ? colors.green : colors.textTertiary },
              ]}
            >
              {streak.current}
            </Text>
          </View>

          {/* This-week mini bar */}
          <View style={styles.weekWrap}>
            <View style={styles.weekTrack}>
              <View style={[styles.weekFill, { width: `${progress * 100}%` }]} />
            </View>
            <Text style={styles.weekText}>
              {weekCount}/{goal}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 14, right: 14 },
  pill: {
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.hairline,
  },
  tint: { backgroundColor: 'rgba(28, 28, 30, 0.72)' },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  line: {
    ...type.footnote,
    color: colors.text,
    fontWeight: '600',
    flex: 1,
  },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  statText: { fontSize: 13, fontWeight: '700' },
  weekWrap: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  weekTrack: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.14)',
    overflow: 'hidden',
  },
  weekFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  weekText: { fontSize: 12, fontWeight: '600', color: colors.textSecondary },
});
