import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Field } from '@/components/Bits';
import { AuthHero } from '@/components/BrandMark';
import { Button } from '@/components/Button';
import { friendlyAuthError } from '@/lib/authErrors';
import { auth } from '@/lib/firebase';
import { googleUnavailableReason, useGoogleSignIn } from '@/lib/googleAuth';
import { routeAfterSignIn, syncAccountData } from '@/lib/postAuth';
import { useProfileStore } from '@/stores/profile';
import { colors, spacing } from '@/theme';

/**
 * Signup via Firebase Auth (email/password or Google) → onboarding, whose
 * final step registers the profile with the backend. A Google account that
 * already registered skips straight to the app.
 */
export default function Signup() {
  const router = useRouter();
  const startSignup = useProfileStore((s) => s.startSignup);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Google users may already have a backend profile — route accordingly.
  const finishGoogle = async () => {
    const destination = await routeAfterSignIn();
    router.replace(destination);
  };
  const { promptGoogle, googleWorking } = useGoogleSignIn(finishGoogle, setError);

  const signup = async () => {
    if (loading) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email to get started.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await createUserWithEmailAndPassword(auth, email.trim(), password);
      syncAccountData(); // fresh account → clear any leftover local data
      startSignup();
      router.replace('/onboarding/name');
    } catch (e) {
      setError(friendlyAuthError(e));
    } finally {
      setLoading(false);
    }
  };

  const googlePress = () => {
    if (googleUnavailableReason) {
      Alert.alert('Almost there', googleUnavailableReason);
      return;
    }
    setError(null);
    promptGoogle();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <AuthHero
            title="Welcome to Gym Buddy"
            subtitle="Let's get you set up, munange — today's workouts and programs are waiting. Tugende! 💪"
          />
          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Field
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="At least 6 characters"
            secureTextEntry
            containerStyle={{ marginTop: spacing.lg, marginBottom: error ? spacing.md : spacing.xl }}
            onSubmitEditing={signup}
          />
          {error && <Text style={styles.error}>{error}</Text>}
          <Button label={loading ? 'Creating account…' : 'Sign up'} loading={loading} onPress={signup} />
          <Button
            label="Continue with Google"
            icon="logo-google"
            variant="glass"
            loading={googleWorking}
            onPress={googlePress}
            style={{ marginTop: spacing.md }}
          />
          <Text style={styles.login}>
            Already have an account?{' '}
            <Text style={{ color: colors.primary, fontWeight: '600' }} onPress={() => router.back()}>
              Log in
            </Text>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.xl, paddingTop: 40 },
  error: {
    color: colors.red,
    fontSize: 14,
    lineHeight: 19,
    marginBottom: 14,
    textAlign: 'center',
  },
  login: { color: colors.textSecondary, textAlign: 'center', marginTop: 28, fontSize: 15 },
});
