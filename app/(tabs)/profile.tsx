import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { GlassCard } from '@/components/GlassCard';
import { useProfileStore } from '@/stores/profile';
import { colors, spacing, TAB_BAR_CLEARANCE, type } from '@/theme';
import { experienceLabels, goalLabels } from '@/types';

/**
 * Profile + settings. Minimal first pass: identity, training summary, and a
 * working logout so the full auth loop is testable. Settings tiles and the
 * referral screen land in a later increment.
 */
export default function Profile() {
  const router = useRouter();
  const profile = useProfileStore((s) => s.profile);
  const logout = useProfileStore((s) => s.logout);

  const name = profile?.name ?? 'Athlete';

  const confirmLogout = () =>
    Alert.alert('Log out?', 'You can log back in any time.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: () => {
          logout();
          router.replace('/login');
        },
      },
    ]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, paddingBottom: TAB_BAR_CLEARANCE }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[type.largeTitle, { marginBottom: spacing.xl }]}>Profile</Text>

        {/* ── Identity ── */}
        <View style={styles.identity}>
          <View style={styles.avatar}>
            <Text style={styles.avatarLetter}>{name[0]?.toUpperCase() ?? 'A'}</Text>
          </View>
          <View>
            <Text style={type.title3}>{name}</Text>
            {!!profile?.email && <Text style={type.subhead}>{profile.email}</Text>}
          </View>
        </View>

        {/* ── Training summary ── */}
        <GlassCard style={{ marginTop: spacing.xl }}>
          <InfoRow
            icon="flag-outline"
            label="Goal"
            value={profile?.goal ? goalLabels[profile.goal] : 'Get fit'}
          />
          <View style={styles.divider} />
          <InfoRow
            icon="calendar-outline"
            label="Schedule"
            value={`${profile?.daysPerWeek ?? 3} days / week`}
          />
          <View style={styles.divider} />
          <InfoRow
            icon="stats-chart-outline"
            label="Experience"
            value={
              profile?.experienceLevel ? experienceLabels[profile.experienceLevel] : 'Beginner'
            }
          />
        </GlassCard>

        {/* ── Settings ── */}
        <View style={{ marginTop: spacing.xl }}>
          <SettingsTile
            icon="gift-outline"
            label="Refer a friend"
            onPress={() => router.push('/referral')}
          />
          <SettingsTile
            icon="notifications-outline"
            label="Notifications"
            onPress={() => router.push('/settings/notifications')}
          />
          <SettingsTile
            icon="shield-outline"
            label="Privacy"
            onPress={() => router.push('/settings/privacy')}
          />
          <SettingsTile
            icon="help-circle-outline"
            label="Help & support"
            onPress={() => router.push('/settings/help')}
          />
        </View>

        <Button
          label="Log out"
          variant="glass"
          icon="log-out-outline"
          style={{ marginTop: spacing.xl }}
          onPress={confirmLogout}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingsTile({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.settingsTile, pressed && onPress && { opacity: 0.7 }]}
    >
      <Ionicons name={icon} size={21} color={colors.text} />
      <Text style={[type.body, { flex: 1 }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
    </Pressable>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={19} color={colors.textSecondary} />
      <Text style={[type.body, { color: colors.textSecondary, flex: 1 }]}>{label}</Text>
      <Text style={type.headline}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: { color: colors.primary, fontSize: 26, fontWeight: '700' },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
  settingsTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.hairline,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.hairline,
    marginVertical: 12,
  },
});
