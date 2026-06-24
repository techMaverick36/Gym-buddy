import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { GlassCard } from '@/components/GlassCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { anatomy, ANATOMY_REGIONS } from '@/data/anatomy';
import { colors, radius, spacing, type } from '@/theme';

const FILTERS = ['All', ...ANATOMY_REGIONS] as const;

/**
 * Learn → Anatomy: every major trainable muscle, what it does, how to train
 * it, and how it recovers. Filter by region; tap a muscle to expand.
 */
export default function Anatomy() {
  const [region, setRegion] = useState<(typeof FILTERS)[number]>('All');
  const [open, setOpen] = useState<string | null>(null);

  const muscles = useMemo(
    () => (region === 'All' ? anatomy : anatomy.filter((m) => m.region === region)),
    [region],
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="Muscle anatomy" />
      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.sm, paddingBottom: 48 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[type.subhead, { marginBottom: spacing.lg }]}>
          Know what you're training, mukwano — every muscle you can build in the gym, what it
          does for you, and how to grow it.
        </Text>

        {/* ── Region filter ── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {FILTERS.map((f) => {
            const active = f === region;
            return (
              <Pressable
                key={f}
                onPress={() => {
                  setRegion(f);
                  setOpen(null);
                }}
              >
                <Text style={[styles.chip, active && styles.chipActive]}>{f}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* ── Muscle cards ── */}
        {muscles.map((m) => {
          const expanded = open === m.name;
          return (
            <View key={m.name} style={{ marginBottom: 10 }}>
              <GlassCard onPress={() => setOpen(expanded ? null : m.name)}>
                <View style={styles.cardHead}>
                  <View style={{ flex: 1 }}>
                    <Text style={[type.caption, { color: colors.primary }]}>
                      {m.region.toUpperCase()}
                    </Text>
                    <Text style={[type.headline, { marginTop: 1 }]}>{m.name}</Text>
                  </View>
                  <Ionicons
                    name={expanded ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color={colors.textTertiary}
                  />
                </View>
                {!expanded && (
                  <Text style={[type.footnote, { marginTop: 6 }]} numberOfLines={2}>
                    {m.whatItDoes}
                  </Text>
                )}
                {expanded && (
                  <View style={{ marginTop: spacing.md, gap: spacing.md }}>
                    <Detail icon="body-outline" label="What it is" text={m.whatItIs} />
                    <Detail icon="flash-outline" label="What it does" text={m.whatItDoes} />
                    <Detail icon="barbell-outline" label="How to train it" text={m.howToTrain} />
                    <Detail icon="bed-outline" label="Recovery" text={m.recovery} />
                  </View>
                )}
              </GlassCard>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

function Detail({
  icon,
  label,
  text,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  text: string;
}) {
  return (
    <View style={styles.detail}>
      <Ionicons name={icon} size={16} color={colors.primary} style={{ marginTop: 2 }} />
      <View style={{ flex: 1 }}>
        <Text style={[type.caption, { color: colors.textSecondary }]}>{label}</Text>
        <Text style={[type.subhead, { color: colors.text, lineHeight: 21, marginTop: 1 }]}>
          {text}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  filters: { gap: 8, paddingBottom: spacing.lg, paddingRight: spacing.xl },
  chip: {
    color: colors.textSecondary,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 14,
    fontWeight: '600',
    overflow: 'hidden',
  },
  chipActive: { color: '#fff', backgroundColor: colors.primary },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  detail: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
});
