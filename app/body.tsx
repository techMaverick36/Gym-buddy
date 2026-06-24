import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { SectionHeader } from '@/components/Bits';
import { GlassCard } from '@/components/GlassCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import {
  bodyCoachLine,
  computeMuscleStatus,
  MuscleStatus,
  RecoveryState,
  statusLine,
} from '@/logic/body';
import { useExerciseLibrary } from '@/stores/program';
import { useSessionStore } from '@/stores/session';
import { colors, radius, spacing, type } from '@/theme';

const stateColors: Record<RecoveryState, { dot: string; soft: string; label: string }> = {
  just_trained: { dot: colors.red, soft: colors.redSoft, label: 'Just trained' },
  recovering: { dot: colors.amber, soft: colors.amberSoft, label: 'Recovering' },
  rested: { dot: colors.green, soft: colors.greenSoft, label: 'Rested' },
};

const formatKg = (kg: number) => (Number.isInteger(kg) ? `${kg}` : kg.toFixed(1));

/**
 * Body — the muscle status grid. Per muscle: recovery state from session
 * history + orientation recovery windows. Rested (green) tiles open the
 * builder pre-filled with that muscle group. Bodyweight log on top.
 */
export default function Body() {
  const router = useRouter();
  const history = useSessionStore((s) => s.history);
  const bodyweight = useSessionStore((s) => s.bodyweight);
  const logBodyWeight = useSessionStore((s) => s.logBodyWeight);
  const library = useExerciseLibrary();

  const [weight, setWeight] = useState('');

  const statuses = useMemo(() => computeMuscleStatus(history, library), [history, library]);
  const coachLine = useMemo(() => bodyCoachLine(statuses), [statuses]);

  const latest = bodyweight[0];
  const previous = bodyweight[1];
  const delta = latest && previous ? latest.weightKg - previous.weightKg : null;

  const saveWeight = () => {
    const value = parseFloat(weight);
    if (!value || value < 20 || value > 500) return;
    logBodyWeight(value);
    setWeight('');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const openBuilder = (status: MuscleStatus) => {
    router.push({ pathname: '/train/build', params: { group: status.builderGroup } });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="Body" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.sm, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Weight ── */}
          <GlassCard>
            <View style={styles.weightTop}>
              <View style={{ flex: 1 }}>
                <Text style={type.footnote}>Body weight</Text>
                {latest ? (
                  <View style={styles.weightValueRow}>
                    <Text style={[type.title1, { marginTop: 2 }]}>
                      {formatKg(latest.weightKg)} kg
                    </Text>
                    {delta !== null && delta !== 0 && (
                      <Text
                        style={[
                          type.footnote,
                          { color: delta < 0 ? colors.green : colors.amber, fontWeight: '600' },
                        ]}
                      >
                        {delta > 0 ? '+' : ''}
                        {formatKg(delta)} kg
                      </Text>
                    )}
                  </View>
                ) : (
                  <Text style={[type.subhead, { marginTop: 4 }]}>
                    Log your first weigh-in below.
                  </Text>
                )}
              </View>
              <View style={styles.scaleIcon}>
                <Ionicons name="scale-outline" size={24} color={colors.primary} />
              </View>
            </View>
            <View style={styles.weighRow}>
              <TextInput
                style={styles.weightInput}
                value={weight}
                onChangeText={setWeight}
                placeholder="Log today (kg)"
                placeholderTextColor={colors.textTertiary}
                keyboardType="decimal-pad"
                returnKeyType="done"
                onSubmitEditing={saveWeight}
              />
              <Pressable onPress={saveWeight} style={styles.saveBtn}>
                <Text style={{ color: '#fff', fontWeight: '600', fontSize: 15 }}>Save</Text>
              </Pressable>
            </View>
          </GlassCard>

          {/* ── Coach suggestion ── */}
          <View style={{ marginTop: spacing.lg }}>
            <GlassCard>
              <View style={styles.coachRow}>
                <Text style={{ fontSize: 24 }}>🦍</Text>
                <Text style={[type.subhead, { flex: 1, color: colors.text }]}>{coachLine}</Text>
              </View>
            </GlassCard>
          </View>

          {/* ── Muscle status grid ── */}
          <View style={{ marginTop: spacing.xxl }}>
            <SectionHeader title="Muscle status" />
            <View style={styles.legend}>
              {(Object.keys(stateColors) as RecoveryState[]).map((state) => (
                <View key={state} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: stateColors[state].dot }]} />
                  <Text style={type.caption}>{stateColors[state].label}</Text>
                </View>
              ))}
            </View>
            <View style={styles.grid}>
              {statuses.map((status) => {
                const palette = stateColors[status.state];
                const tappable = status.state === 'rested';
                return (
                  <View key={status.muscle} style={styles.tileWrap}>
                    <GlassCard
                      onPress={tappable ? () => openBuilder(status) : undefined}
                      padding={spacing.md}
                    >
                      <View style={[styles.tileBadge, { backgroundColor: palette.soft }]}>
                        <View style={[styles.legendDot, { backgroundColor: palette.dot }]} />
                        <Text style={[type.caption, { color: palette.dot, fontWeight: '600' }]}>
                          {stateColors[status.state].label}
                        </Text>
                      </View>
                      <View style={styles.tileTitleRow}>
                        <Text style={[type.headline, { flex: 1 }]} numberOfLines={1}>
                          {status.label}
                        </Text>
                        {tappable && (
                          <Ionicons name="chevron-forward" size={15} color={colors.textTertiary} />
                        )}
                      </View>
                      <Text style={[type.caption, { marginTop: 3 }]} numberOfLines={2}>
                        {statusLine(status)}
                      </Text>
                    </GlassCard>
                  </View>
                );
              })}
            </View>
            <Text style={[type.footnote, { marginTop: spacing.sm }]}>
              Tap a rested muscle to build a workout around it. Recovery windows come from your
              workout orientation science.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  weightTop: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  weightValueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  scaleIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weighRow: { flexDirection: 'row', gap: 10 },
  weightInput: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radius.control,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
  saveBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.control,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  coachRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  legend: { flexDirection: 'row', gap: 16, marginBottom: spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tileWrap: { width: '48%' },
  tileBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 4,
    marginBottom: 8,
  },
  tileTitleRow: { flexDirection: 'row', alignItems: 'center' },
});
