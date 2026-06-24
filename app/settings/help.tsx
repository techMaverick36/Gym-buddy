import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import React, { useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { GlassCard } from '@/components/GlassCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, spacing, type } from '@/theme';

const faqs: { q: string; a: string }[] = [
  {
    q: 'How do streaks work?',
    a: 'Complete a workout and your streak goes up by one — once per calendar day, so two sessions in a day still count as one. Skip a full day and the streak resets. The coach will warn you before it breaks (once notifications are live).',
  },
  {
    q: 'How are personal records calculated?',
    a: 'After every workout, Gym Buddy finds your heaviest set per exercise. If it beats your standing best (heavier weight, or same weight for more reps), it becomes your new PR and the coach celebrates it.',
  },
  {
    q: 'Why does the app warn me about switching programs?',
    a: "Programs need at least 4 weeks before results show — your body adapts to consistent stimulus, not novelty. Program-hopping is how progress dies, mukwano. The app tracks how long you've been on your program and asks you to stay the course.",
  },
  {
    q: 'Why was I told a program is too advanced?',
    a: "Gym Buddy checks a program's difficulty against your age, training experience, and your lift records. An advanced program loaded onto a beginner builds injuries, not muscle. You can always start anyway — but the recommended program will serve you better.",
  },
  {
    q: 'Can I add my own exercises and workouts?',
    a: 'Yes. In the workout builder or the exercise library, tap "Add your own exercise". Build workouts by muscle group and flip on "Save for reuse" to keep them in your custom list.',
  },
  {
    q: 'Is my data backed up?',
    a: 'Right now everything lives on your phone. Account sync is coming — once you sign in, your training log will be backed up automatically.',
  },
];

/** Help & support — FAQ plus contact. */
export default function Help() {
  const [open, setOpen] = useState<string | null>(null);
  const version = Constants.expoConfig?.version ?? '0.1.0';

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="Help & support" />
      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.sm, paddingBottom: 48 }}
      >
        <Text style={[type.title3, { marginBottom: spacing.md }]}>Common questions</Text>
        {faqs.map((faq) => {
          const expanded = open === faq.q;
          return (
            <View key={faq.q} style={{ marginBottom: 10 }}>
              <GlassCard onPress={() => setOpen(expanded ? null : faq.q)}>
                <View style={styles.row}>
                  <Text style={[type.headline, { flex: 1, fontSize: 16 }]}>{faq.q}</Text>
                  <Ionicons
                    name={expanded ? 'chevron-up' : 'chevron-down'}
                    size={17}
                    color={colors.textTertiary}
                  />
                </View>
                {expanded && (
                  <Text
                    style={[type.subhead, { color: colors.text, lineHeight: 22, marginTop: spacing.md }]}
                  >
                    {faq.a}
                  </Text>
                )}
              </GlassCard>
            </View>
          );
        })}

        <Text style={[type.title3, { marginTop: spacing.xl, marginBottom: spacing.md }]}>
          Still stuck?
        </Text>
        <Button
          label="Email support"
          icon="mail-outline"
          variant="glass"
          onPress={() =>
            Linking.openURL(
              `mailto:support@spotter.app?subject=Gym Buddy support (v${version})`,
            )
          }
        />
        <Button
          label="WhatsApp us"
          icon="logo-whatsapp"
          variant="glass"
          style={{ marginTop: spacing.md }}
          onPress={() =>
            Linking.openURL('https://wa.me/256700000000?text=Gyendi%21%20I%20need%20help%20with%20Gym%20Buddy')
          }
        />

        <Text style={[type.caption, { textAlign: 'center', marginTop: spacing.xxl }]}>
          Gym Buddy v{version} · Made with 💪 in Kampala
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
