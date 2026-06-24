import { useRouter } from 'expo-router';
import React, { useState } from 'react';

import { Field } from '@/components/Bits';
import { OnboardingScaffold } from '@/components/OnboardingScaffold';
import { useProfileStore } from '@/stores/profile';
import { spacing } from '@/theme';

export default function OnboardingName() {
  const router = useRouter();
  const { draft, setDraft } = useProfileStore();
  const setPendingReferralCode = useProfileStore((s) => s.setPendingReferralCode);
  const [name, setName] = useState(draft.name ?? '');
  const [referral, setReferral] = useState(
    useProfileStore.getState().pendingReferralCode ?? '',
  );

  return (
    <OnboardingScaffold
      step={1}
      title="What's your name?"
      subtitle="This is how your coach will greet you."
      onContinue={() => {
        if (name.trim()) setDraft({ name: name.trim() });
        // Capture a friend's code; redeemed after registration (first-workout).
        const code = referral.trim().toUpperCase();
        setPendingReferralCode(code.length >= 4 ? code : null);
        router.push('/onboarding/body');
      }}
    >
      <Field label="First name" value={name} onChangeText={setName} placeholder="e.g. Alex" autoFocus />
      <Field
        label="Referral code (optional)"
        value={referral}
        onChangeText={setReferral}
        placeholder="A friend's code"
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={12}
        containerStyle={{ marginTop: spacing.lg }}
      />
    </OnboardingScaffold>
  );
}
