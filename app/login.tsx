import { useRouter } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Field } from '@/components/Bits';
import { AuthHero } from '@/components/BrandMark';
import { Button } from '@/components/Button';
import { friendlyAuthError } from '@/lib/authErrors';
import { auth } from '@/lib/firebase';
import { googleUnavailableReason, useGoogleSignIn } from '@/lib/googleAuth';
import { routeAfterSignIn } from '@/lib/postAuth';
import { colors, spacing, type } from '@/theme';

/**
 * Login via Firebase Auth (email/password or Google), then the backend
 * profile fetch decides the destination: registered → tabs; never
 * registered → onboarding; backend unreachable → local fallback.
 */
export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const finishSignIn = async () => {
    const destination = await routeAfterSignIn();
    router.replace(destination);
  };

  const { promptGoogle, googleWorking } = useGoogleSignIn(finishSignIn, setError);

  const login = async () => {
    if (loading) return;
    if (!email.includes('@') || password.length === 0) {
      setError('Enter your email and password to continue.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      await finishSignIn();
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
          {/* ── Hero ── */}
          <AuthHero
            title="Welcome back to Gym Buddy"
            subtitle="I kept your spot warm, munange — let's pick up right where we left off. 💪"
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
            placeholder="••••••••"
            secureTextEntry
            containerStyle={{ marginTop: spacing.lg }}
            onSubmitEditing={login}
          />
          <Text style={styles.forgot} onPress={() => router.push('/forgot-password')}>
            Forgot password?
          </Text>

          {error && <Text style={styles.error}>{error}</Text>}

          <Button label={loading ? 'Logging in…' : 'Log in'} loading={loading} onPress={login} />

          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={type.footnote}>or continue with</Text>
            <View style={styles.divider} />
          </View>

          <Button
            label="Google"
            icon="logo-google"
            variant="glass"
            loading={googleWorking}
            onPress={googlePress}
          />

          <Text style={styles.signup}>
            New here?{' '}
            <Text style={{ color: colors.primary, fontWeight: '600' }} onPress={() => router.push('/signup')}>
              Create an account
            </Text>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.xl, paddingTop: 48 },
  forgot: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'right',
    marginTop: 10,
    marginBottom: 18,
  },
  error: {
    color: colors.red,
    fontSize: 14,
    lineHeight: 19,
    marginBottom: 14,
    textAlign: 'center',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 26,
  },
  divider: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: colors.hairline },
  signup: {
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 30,
    fontSize: 15,
  },
});
