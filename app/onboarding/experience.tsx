import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { OnboardingScaffold } from '@/components/OnboardingScaffold';
import { useProfileStore } from '@/stores/profile';
import { colors, radius } from '@/theme';
import { ExperienceLevel, experienceLabels } from '@/types';

const blurbs: Record<ExperienceLevel, string> = {
  beginner: 'New to training or returning after a long break.',
  intermediate: 'Comfortable with the basics, training regularly.',
  advanced: 'Years of consistent training under the bar.',
};

export default function OnboardingExperience() {
  const router = useRouter();
  const { draft, setDraft } = useProfileStore();
  const [level, setLevel] = useState<ExperienceLevel | undefined>(draft.experienceLevel);

  return (
    <OnboardingScaffold
      step={5}
      title="What's your experience?"
      subtitle="We'll set starting weights and progression to match."
      canContinue={!!level}
      onContinue={() => {
        setDraft({ experienceLevel: level });
        router.push('/onboarding/first-workout');
      }}
    >
      {(Object.keys(blurbs) as ExperienceLevel[]).map((l) => {
        const active = level === l;
        return (
          <Pressable
            key={l}
            onPress={() => setLevel(l)}
            style={[styles.option, active && styles.optionActive]}
          >
            <Text style={styles.title}>{experienceLabels[l]}</Text>
            <Text style={styles.blurb}>{blurbs[l]}</Text>
          </Pressable>
        );
      })}
    </OnboardingScaffold>
  );
}

const styles = StyleSheet.create({
  option: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: colors.hairline,
    borderRadius: radius.control,
    padding: 18,
    marginBottom: 12,
  },
  optionActive: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  title: { color: colors.text, fontSize: 17, fontWeight: '600' },
  blurb: { color: colors.textSecondary, fontSize: 14, marginTop: 4 },
});
