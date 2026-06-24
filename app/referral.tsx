import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { GlassCard } from '@/components/GlassCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { referralLink } from '@/lib/links';
import { fetchReferralStats, type ReferralStats } from '@/lib/referrals';
import { useProfileStore } from '@/stores/profile';
import { colors, spacing, type } from '@/theme';

/** Referral — your code, copy + share, and stats (real once backend lands). */
export default function Referral() {
  const code = useProfileStore((s) => s.profile?.referralCode) ?? 'SPOT-XXXX';
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState<ReferralStats | null>(null);

  useEffect(() => {
    let active = true;
    fetchReferralStats().then((s) => {
      if (active) setStats(s);
    });
    return () => {
      active = false;
    };
  }, []);

  const copy = async () => {
    await Clipboard.setStringAsync(code);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const share = () =>
    Share.share({
      message: `Train with me on Gym Buddy 💪 Use my code ${code} to get started: ${referralLink(code)}`,
    });

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="Refer a friend" />
      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.sm }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[type.subhead, { marginTop: 0 }]}>
          Share your code. When a friend signs up and completes their first workout, you both
          get a reward.
        </Text>

        <View style={{ marginTop: spacing.xl }}>
          <GlassCard>
            <Text style={[type.footnote, { textAlign: 'center' }]}>Your code</Text>
            <Text style={styles.code}>{code}</Text>
            <Pressable onPress={copy} style={styles.copy}>
              <Ionicons
                name={copied ? 'checkmark' : 'copy-outline'}
                size={16}
                color={colors.primary}
              />
              <Text style={[type.footnote, { color: colors.primary, fontWeight: '600' }]}>
                {copied ? 'Copied' : 'Copy code'}
              </Text>
            </Pressable>
          </GlassCard>
        </View>

        <Button label="Share invite" icon="share-outline" style={{ marginTop: spacing.lg }} onPress={share} />

        <View style={styles.stats}>
          <StatCard value={stats ? String(stats.invited) : '—'} label="Invited" />
          <StatCard value={stats ? String(stats.joined) : '—'} label="Joined" />
          <StatCard value={stats ? String(stats.rewardDays) : '—'} label="Reward days" />
        </View>
        {!stats && (
          <Text style={[type.caption, { textAlign: 'center', marginTop: spacing.md }]}>
            Connect to see your latest referral stats.
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1 }}>
      <GlassCard padding={14}>
        <Text style={[type.title2, { textAlign: 'center' }]}>{value}</Text>
        <Text style={[type.footnote, { textAlign: 'center', marginTop: 2 }]}>{label}</Text>
      </GlassCard>
    </View>
  );
}

const styles = StyleSheet.create({
  code: {
    color: colors.primary,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: 3,
    textAlign: 'center',
    marginTop: 8,
  },
  copy: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
  },
  stats: { flexDirection: 'row', gap: 12, marginTop: spacing.xxl },
});
