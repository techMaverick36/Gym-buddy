import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { registerBackendProfile } from '@/lib/profileSync';
import { consumePendingReferral } from '@/lib/referrals';
import { useProfileStore } from '@/stores/profile';
import { colors, spacing, type } from '@/theme';

/** Final onboarding step — persist everything collected and head home. */
export default function OnboardingFirstWorkout() {
  const router = useRouter();
  const completeOnboarding = useProfileStore((s) => s.completeOnboarding);

  const finish = () => {
    completeOnboarding();
    // Register with the backend in the background (no-op in demo mode). On
    // success, adopt the canonical profile — notably its referral code.
    const fresh = useProfileStore.getState().profile;
    if (fresh) {
      registerBackendProfile(fresh).then((remote) => {
        if (remote) {
          useProfileStore.getState().setProfile(remote);
          // Now that the backend profile exists, apply any friend's code.
          consumePendingReferral();
        }
      });
    }
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.body}>
        <View style={styles.badge}>
          <Ionicons name="rocket" size={44} color={colors.primary} />
        </View>
        <Text style={[type.title1, { textAlign: 'center', marginTop: 28 }]}>
          You're all set!
        </Text>
        <Text style={[type.subhead, { textAlign: 'center', marginTop: 8 }]}>
          Your coach is ready. Let's get to work — tukola!
        </Text>
      </View>
      <View style={{ padding: spacing.xl }}>
        <Button label="Let's go" icon="play" onPress={finish} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  badge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
