import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GlassCard } from '@/components/GlassCard';
import { articles, foodSections, goalPlans } from '@/data/nutrition';
import { colors, radius, spacing, TAB_BAR_CLEARANCE, type } from '@/theme';

const SEGMENTS = ['Food Guide', 'My Goal', 'Learn'] as const;

/** Nutrition hub — the Ugandan food database in three segments. */
export default function Nutrition() {
  const [segment, setSegment] = useState<(typeof SEGMENTS)[number]>('Food Guide');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, paddingBottom: TAB_BAR_CLEARANCE }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[type.largeTitle, { marginBottom: spacing.lg }]}>Nutrition</Text>

        {/* ── Apple-style segmented control ── */}
        <View style={styles.segmentTrack}>
          {SEGMENTS.map((s) => {
            const active = s === segment;
            return (
              <Pressable
                key={s}
                style={[styles.segment, active && styles.segmentActive]}
                onPress={() => {
                  Haptics.selectionAsync();
                  setSegment(s);
                }}
              >
                <Text
                  style={[
                    styles.segmentLabel,
                    active && { color: colors.text, fontWeight: '600' },
                  ]}
                >
                  {s}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={{ marginTop: spacing.xl }}>
          {segment === 'Food Guide' && <FoodGuide />}
          {segment === 'My Goal' && <Goals />}
          {segment === 'Learn' && <Learn />}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Food Guide ────────────────────────────────────────────────────────────────

function FoodGuide() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <>
      {foodSections.map((section) => {
        const expanded = open === section.title;
        return (
          <View key={section.title} style={{ marginBottom: 12 }}>
            <GlassCard
              onPress={() => setOpen(expanded ? null : section.title)}
            >
              <View style={styles.row}>
                <View style={[styles.emoji, { backgroundColor: `${section.color}22` }]}>
                  <Text style={{ fontSize: 22 }}>{section.emoji}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={type.headline}>{section.title}</Text>
                  <Text style={[type.footnote, { marginTop: 2 }]}>{section.subtitle}</Text>
                </View>
                <Ionicons
                  name={expanded ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color={colors.textTertiary}
                />
              </View>
              {expanded && (
                <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
                  {section.items.map((item) => (
                    <View key={item.name} style={{ flexDirection: 'row', gap: 10 }}>
                      <View style={[styles.bullet, { backgroundColor: section.color }]} />
                      <View style={{ flex: 1 }}>
                        <Text style={[type.headline, { fontSize: 15 }]}>{item.name}</Text>
                        <Text style={[type.caption, { color: colors.primary, marginTop: 1 }]}>
                          {item.macro}
                        </Text>
                        <Text style={[type.footnote, { marginTop: 2 }]}>{item.note}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </GlassCard>
          </View>
        );
      })}
    </>
  );
}

// ─── My Goal ───────────────────────────────────────────────────────────────────

function Goals() {
  return (
    <>
      {goalPlans.map((plan) => (
        <View key={plan.title} style={{ marginBottom: 14 }}>
          <GlassCard>
            <View style={styles.row}>
              <View style={[styles.emoji, { backgroundColor: `${plan.color}22` }]}>
                <Ionicons name={plan.icon as never} size={20} color={plan.color} />
              </View>
              <Text style={type.headline}>{plan.title}</Text>
            </View>
            <View style={{ marginTop: spacing.lg, gap: 9 }}>
              {plan.dailyFoods.map((food) => (
                <View key={food} style={{ flexDirection: 'row', gap: 9, alignItems: 'flex-start' }}>
                  <Ionicons name="checkmark-circle-outline" size={17} color={plan.color} />
                  <Text style={[type.subhead, { color: colors.text, flex: 1 }]}>{food}</Text>
                </View>
              ))}
            </View>
            <View style={[styles.tip, { backgroundColor: `${plan.color}14` }]}>
              <Ionicons name="bulb-outline" size={16} color={plan.color} />
              <Text style={[type.footnote, { color: colors.text, flex: 1, lineHeight: 19 }]}>
                {plan.tip}
              </Text>
            </View>
          </GlassCard>
        </View>
      ))}
    </>
  );
}

// ─── Learn ─────────────────────────────────────────────────────────────────────

function Learn() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <>
      {articles.map((article) => {
        const expanded = open === article.title;
        return (
          <View key={article.title} style={{ marginBottom: 12 }}>
            <GlassCard onPress={() => setOpen(expanded ? null : article.title)}>
              <View style={styles.row}>
                <Ionicons name={article.icon as never} size={22} color={colors.primary} />
                <Text style={[type.headline, { flex: 1 }]}>{article.title}</Text>
                <Ionicons
                  name={expanded ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color={colors.textTertiary}
                />
              </View>
              {expanded && (
                <Text style={[type.subhead, { color: colors.text, lineHeight: 23, marginTop: spacing.md }]}>
                  {article.body}
                </Text>
              )}
            </GlassCard>
          </View>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  segmentTrack: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.control,
    padding: 3,
  },
  segment: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radius.control - 3,
    alignItems: 'center',
  },
  segmentActive: { backgroundColor: colors.surfaceElevated },
  segmentLabel: { color: colors.textSecondary, fontSize: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  emoji: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bullet: { width: 6, height: 6, borderRadius: 3, marginTop: 7 },
  tip: {
    flexDirection: 'row',
    gap: 9,
    alignItems: 'flex-start',
    padding: spacing.md,
    borderRadius: 12,
    marginTop: spacing.lg,
  },
});
