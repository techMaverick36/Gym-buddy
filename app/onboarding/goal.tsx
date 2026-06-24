import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { OnboardingScaffold } from '@/components/OnboardingScaffold';
import { useProfileStore } from '@/stores/profile';
import { colors, radius } from '@/theme';
import { FitnessGoal, goalLabels } from '@/types';

const icons: Record<FitnessGoal, keyof typeof Ionicons.glyphMap> = {
  build_muscle: 'barbell',
  lose_weight: 'flame',
  get_fit: 'walk',
  stay_active: 'leaf',
};

export default function OnboardingGoal() {
  const router = useRouter();
  const { draft, setDraft } = useProfileStore();
  const [goal, setGoal] = useState<FitnessGoal | undefined>(draft.goal);

  return (
    <OnboardingScaffold
      step={3}
      title="What's your goal?"
      subtitle="Your plan and coach adapt to this."
      canContinue={!!goal}
      onContinue={() => {
        setDraft({ goal });
        router.push('/onboarding/schedule');
      }}
    >
      <View style={styles.grid}>
        {(Object.keys(goalLabels) as FitnessGoal[]).map((g) => {
          const active = goal === g;
          return (
            <Pressable
              key={g}
              onPress={() => setGoal(g)}
              style={[styles.card, active && styles.cardActive]}
            >
              <Ionicons
                name={icons[g]}
                size={26}
                color={active ? colors.primary : colors.textSecondary}
              />
              <Text style={[styles.label, active && { color: colors.text }]}>
                {goalLabels[g]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </OnboardingScaffold>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: {
    width: '47%',
    aspectRatio: 1.15,
    borderRadius: radius.card,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.hairline,
    padding: 18,
    justifyContent: 'space-between',
  },
  cardActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  label: { color: colors.textSecondary, fontSize: 16, fontWeight: '600' },
});
