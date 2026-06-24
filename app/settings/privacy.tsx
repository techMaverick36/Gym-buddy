import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { GlassCard } from '@/components/GlassCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useProgramStore } from '@/stores/program';
import { useSessionStore } from '@/stores/session';
import { colors, spacing, type } from '@/theme';

const sections: { icon: keyof typeof Ionicons.glyphMap; title: string; body: string }[] = [
  {
    icon: 'phone-portrait-outline',
    title: 'Your data lives on your phone',
    body:
      'Workouts, streaks, personal records, body weight, and custom workouts are stored on this device. Nothing leaves your phone until you connect an account.',
  },
  {
    icon: 'cloud-outline',
    title: 'When you connect an account',
    body:
      'Once sign-in is activated, your training data syncs to Gym Buddy servers so it survives a lost phone and powers coach messages. We store your email, profile answers (age, goal, experience), and training log — nothing else.',
  },
  {
    icon: 'eye-off-outline',
    title: 'What we never do',
    body:
      'We don’t sell your data, we don’t show third-party ads, and we don’t track you across other apps. Sharing your streak is always your choice, started by you.',
  },
  {
    icon: 'trash-outline',
    title: 'Deleting your data',
    body:
      'You can clear everything stored on this device below, any time. Once accounts are live, deleting your account will also erase your server-side data permanently.',
  },
];

/** Privacy — plain-language policy plus a working local data wipe. */
export default function Privacy() {
  const resetSessions = useSessionStore((s) => s.reset);
  const resetPrograms = useProgramStore((s) => s.reset);

  const clearData = () =>
    Alert.alert(
      'Clear on-device data?',
      'This erases your workout history, streak, records, body weight log, and custom workouts on this phone. It cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear everything',
          style: 'destructive',
          onPress: () => {
            resetSessions();
            resetPrograms();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            Alert.alert('Done', 'Your on-device training data has been cleared.');
          },
        },
      ],
    );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="Privacy" />
      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.sm, paddingBottom: 48 }}
      >
        {sections.map((section) => (
          <View key={section.title} style={{ marginBottom: 12 }}>
            <GlassCard>
              <View style={styles.row}>
                <View style={styles.icon}>
                  <Ionicons name={section.icon} size={19} color={colors.primary} />
                </View>
                <Text style={[type.headline, { flex: 1 }]}>{section.title}</Text>
              </View>
              <Text style={[type.subhead, { color: colors.text, lineHeight: 22, marginTop: spacing.md }]}>
                {section.body}
              </Text>
            </GlassCard>
          </View>
        ))}

        <Button
          label="Clear on-device data"
          icon="trash-outline"
          variant="glass"
          style={{ marginTop: spacing.md }}
          onPress={clearData}
        />
        <Text style={[type.caption, { textAlign: 'center', marginTop: spacing.md }]}>
          Your profile and login stay — only training data is cleared.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
