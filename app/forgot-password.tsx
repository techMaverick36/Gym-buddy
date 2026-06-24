import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { sendPasswordResetEmail } from 'firebase/auth';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Field } from '@/components/Bits';
import { Button } from '@/components/Button';
import { friendlyAuthError } from '@/lib/authErrors';
import { auth } from '@/lib/firebase';
import { colors, spacing, type } from '@/theme';

/** Password reset via Firebase — sends a real reset link to the email. */
export default function ForgotPassword() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendReset = async () => {
    if (loading) return;
    if (!email.includes('@')) {
      setError('Enter the email you signed up with.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setSent(true);
    } catch (e) {
      setError(friendlyAuthError(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {sent ? (
        <View style={styles.sent}>
          <View style={styles.badge}>
            <Ionicons name="mail-open-outline" size={42} color={colors.green} />
          </View>
          <Text style={[type.title2, { textAlign: 'center', marginTop: 24 }]}>
            Check your inbox
          </Text>
          <Text style={[type.subhead, { textAlign: 'center', marginTop: 8 }]}>
            We sent a password reset link to{'\n'}
            {email}
          </Text>
          <Button label="Back to log in" onPress={() => router.back()} style={{ marginTop: 36, alignSelf: 'stretch' }} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={type.title1}>Reset your password</Text>
          <Text style={[type.subhead, { marginTop: 6, marginBottom: 28 }]}>
            Enter the email you signed up with and we'll send you a reset link.
          </Text>
          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            containerStyle={{ marginBottom: error ? spacing.md : spacing.xl }}
            onSubmitEditing={sendReset}
          />
          {error && <Text style={styles.error}>{error}</Text>}
          <Button
            label={loading ? 'Sending…' : 'Send reset link'}
            loading={loading}
            onPress={sendReset}
          />
        </ScrollView>
      )}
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
  sent: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  badge: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: colors.greenSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
