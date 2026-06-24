import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Text, View } from 'react-native';

import { ChipRow, Field } from '@/components/Bits';
import { OnboardingScaffold } from '@/components/OnboardingScaffold';
import { useProfileStore } from '@/stores/profile';
import { spacing, type } from '@/theme';
import { Gender } from '@/types';

const genders: { label: string; value: Gender }[] = [
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
  { label: 'Other', value: 'other' },
  { label: 'Prefer not to say', value: 'prefer_not_to_say' },
];

export default function OnboardingBody() {
  const router = useRouter();
  const { draft, setDraft } = useProfileStore();
  const [age, setAge] = useState(draft.age?.toString() ?? '');
  const [height, setHeight] = useState(draft.heightCm?.toString() ?? '');
  const [weight, setWeight] = useState(draft.weightKg?.toString() ?? '');
  const [gender, setGender] = useState<Gender | undefined>(draft.gender);

  return (
    <OnboardingScaffold
      step={2}
      title="Tell us about you"
      subtitle="We use this to size your plan. You can change it later."
      onContinue={() => {
        setDraft({
          age: parseInt(age, 10) || undefined,
          heightCm: parseFloat(height) || undefined,
          weightKg: parseFloat(weight) || undefined,
          gender,
        });
        router.push('/onboarding/goal');
      }}
    >
      <Field label="Age" value={age} onChangeText={setAge} placeholder="Years" keyboardType="number-pad" />
      <Text style={[type.footnote, { fontWeight: '600', marginTop: spacing.lg, marginBottom: 8 }]}>
        Gender
      </Text>
      <ChipRow
        options={genders.map((g) => g.label)}
        selected={genders.find((g) => g.value === gender)?.label ?? null}
        onSelect={(label) => setGender(genders.find((g) => g.label === label)?.value)}
      />
      <View style={{ flexDirection: 'row', gap: 12, marginTop: spacing.lg }}>
        <Field
          label="Height (cm)"
          value={height}
          onChangeText={setHeight}
          placeholder="175"
          keyboardType="decimal-pad"
          containerStyle={{ flex: 1 }}
        />
        <Field
          label="Weight (kg)"
          value={weight}
          onChangeText={setWeight}
          placeholder="70"
          keyboardType="decimal-pad"
          containerStyle={{ flex: 1 }}
        />
      </View>
    </OnboardingScaffold>
  );
}
