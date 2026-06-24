import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { GlassCard } from '@/components/GlassCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { NotificationPrefs, useSettingsStore } from '@/stores/settings';
import { colors, spacing, type } from '@/theme';

const rows: {
  key: keyof NotificationPrefs;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
}[] = [
  {
    key: 'coachMessages',
    icon: 'flash-outline',
    title: 'Coach messages',
    subtitle: 'Nudges and motivation from the Kampala Gym Rat',
  },
  {
    key: 'workoutReminders',
    icon: 'barbell-outline',
    title: 'Workout reminders',
    subtitle: "A heads-up on days you've planned to train",
  },
  {
    key: 'streakAlerts',
    icon: 'flame-outline',
    title: 'Streak alerts',
    subtitle: 'A warning before your streak is about to break',
  },
  {
    key: 'milestones',
    icon: 'trophy-outline',
    title: 'Milestones & PRs',
    subtitle: 'Celebrations for new records and streak milestones',
  },
];

/** Notification preferences — respected once push delivery is wired. */
export default function Notifications() {
  const prefs = useSettingsStore((s) => s.notifications);
  const setNotification = useSettingsStore((s) => s.setNotification);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="Notifications" />
      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.sm }}
      >
        <GlassCard>
          {rows.map((row, i) => (
            <View key={row.key}>
              {i > 0 && <View style={styles.divider} />}
              <View style={styles.row}>
                <View style={styles.icon}>
                  <Ionicons name={row.icon} size={19} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={type.body}>{row.title}</Text>
                  <Text style={[type.footnote, { marginTop: 1 }]}>{row.subtitle}</Text>
                </View>
                <Switch
                  value={prefs[row.key]}
                  onValueChange={(v) => setNotification(row.key, v)}
                  trackColor={{ true: colors.primary }}
                />
              </View>
            </View>
          ))}
        </GlassCard>

        <View style={styles.note}>
          <Ionicons name="information-circle-outline" size={17} color={colors.textSecondary} />
          <Text style={[type.footnote, { flex: 1, lineHeight: 19 }]}>
            Your preferences are saved now and will take effect the moment push delivery is
            activated. While running in Expo Go, notifications can't be delivered yet.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
  icon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.hairline,
    marginVertical: 12,
  },
  note: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    marginTop: spacing.lg,
    paddingHorizontal: 4,
  },
});
