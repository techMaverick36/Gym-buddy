import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { OnboardingScaffold } from '@/components/OnboardingScaffold';
import { useProfileStore } from '@/stores/profile';
import { colors, radius } from '@/theme';

export default function OnboardingSchedule() {
  const router = useRouter();
  const { draft, setDraft } = useProfileStore();
  const [days, setDays] = useState<number | undefined>(draft.daysPerWeek);

  return (
    <OnboardingScaffold
      step={4}
      title="How often can you train?"
      subtitle="Pick a realistic number — consistency beats intensity."
      canContinue={days != null}
      onContinue={() => {
        setDraft({ daysPerWeek: days });
        router.push('/onboarding/experience');
      }}
    >
      {[2, 3, 4, 5].map((option) => {
        const active = days === option;
        return (
          <Pressable
            key={option}
            onPress={() => setDays(option)}
            style={[styles.option, active && styles.optionActive]}
          >
            <Text style={styles.days}>{option}</Text>
            <Text style={styles.label}>days per week</Text>
            {active && <Ionicons name="checkmark-circle" size={22} color={colors.primary} />}
          </Pressable>
        );
      })}
    </OnboardingScaffold>
  );
}

const styles = StyleSheet.create({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.control,
    padding: 18,
    marginBottom: 12,
  },
  optionActive: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  days: { color: colors.text, fontSize: 24, fontWeight: '700', width: 30 },
  label: { color: colors.textSecondary, fontSize: 16, flex: 1 },
});
