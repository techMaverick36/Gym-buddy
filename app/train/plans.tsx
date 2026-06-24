import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SectionHeader } from '@/components/Bits';
import { GlassCard } from '@/components/GlassCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { programCatalogue } from '@/data/programs';
import { confirmDeleteWorkout } from '@/logic/deleteWorkout';
import { checkProgramSuitability } from '@/logic/suitability';
import { useProfileStore } from '@/stores/profile';
import { useProgramStore } from '@/stores/program';
import { useSessionStore } from '@/stores/session';
import { colors, radius, spacing, type } from '@/theme';
import {
  ExperienceLevel,
  WorkoutPlan,
  daysOn,
  experienceLabels,
  weeksOn,
} from '@/types';

const difficultyColor: Record<ExperienceLevel, string> = {
  beginner: colors.green,
  intermediate: colors.amber,
  advanced: colors.red,
};

/**
 * The program catalogue. Picking a program runs two guards:
 *  1. suitability — difficulty vs the user's age/experience/PR strength,
 *  2. anti-hopping — has the current program had its minimum weeks?
 */
export default function Plans() {
  const router = useRouter();
  const profile = useProfileStore((s) => s.profile);
  const prs = useSessionStore((s) => s.prs);
  const deletePRs = useSessionStore((s) => s.deletePRs);
  const { activeProgram, customPlans, startProgram, deleteCustomPlan } = useProgramStore();

  const commit = (plan: WorkoutPlan) => {
    startProgram(plan);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Locked in 🔒', `${plan.name} is now your program. Tukola!`, [
      { text: 'Later', onPress: () => router.back() },
      { text: 'Start now', onPress: () => router.replace('/workout/active') },
    ]);
  };

  // Guard 2: the Kampala Gym Rat's anti-hopping warning.
  const hopCheck = (plan: WorkoutPlan) => {
    if (activeProgram && activeProgram.planId !== plan.id) {
      const minWeeks = Math.min(plan.weeks ?? 4, 4);
      const on = weeksOn(activeProgram);
      if (on < minWeeks) {
        const timeOn =
          on >= 1
            ? `${on} ${on === 1 ? 'week' : 'weeks'}`
            : `${daysOn(activeProgram)} ${daysOn(activeProgram) === 1 ? 'day' : 'days'}`;
        const hopLine =
          activeProgram.switchCount >= 2
            ? `\n\nThat would be switch number ${activeProgram.switchCount + 1}. The iron rewards patience, ssebo.`
            : '';
        Alert.alert(
          'Hold up, mukwano',
          `You've been on ${activeProgram.planName} for only ${timeOn}. Give a program at least ${minWeeks} weeks before the results show — program-hopping is how progress dies.${hopLine}\n\nKale — stay the course?`,
          [
            { text: 'Stay on my program', style: 'cancel' },
            { text: 'Switch anyway', style: 'destructive', onPress: () => commit(plan) },
          ],
        );
        return;
      }
    }
    commit(plan);
  };

  // Guard 1: suitability.
  const choosePlan = (plan: WorkoutPlan) => {
    const result = checkProgramSuitability(plan, profile, prs, programCatalogue);
    if (result.verdict === 'suitable') {
      hopCheck(plan);
      return;
    }
    const recommendation = result.recommendation;
    Alert.alert(
      result.verdict === 'unsuitable' ? 'This program is too advanced' : 'Quick check, ssebo',
      result.reasons.join('\n\n') +
        (recommendation
          ? `\n\nBetter fit: ${recommendation.name}${recommendation.difficulty ? ` (${experienceLabels[recommendation.difficulty].toLowerCase()})` : ''}`
          : ''),
      [
        ...(recommendation
          ? [{ text: 'Use the better fit', onPress: () => hopCheck(recommendation) }]
          : []),
        { text: 'Build my own', onPress: () => router.push('/train/build') },
        { text: 'Start anyway', style: 'destructive' as const, onPress: () => hopCheck(plan) },
        { text: 'Cancel', style: 'cancel' as const },
      ],
    );
  };

  const confirmDelete = (plan: WorkoutPlan) =>
    confirmDeleteWorkout({
      plan,
      customPlans,
      prs,
      deletePlan: deleteCustomPlan,
      deletePRs,
    });

  const activeTotalWeeks = activeProgram
    ? [...programCatalogue, ...customPlans].find((p) => p.id === activeProgram.planId)?.weeks
    : undefined;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="Programs" />
      <ScrollView
        contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.sm, paddingBottom: 48 }}
        showsVerticalScrollIndicator={false}
      >
        {activeProgram && (
          <Pressable
            onPress={() => router.push(`/train/workout/${activeProgram.planId}`)}
            style={({ pressed }) => [styles.activeBanner, pressed && { opacity: 0.8 }]}
          >
            <Ionicons name="flag" size={18} color={colors.green} />
            <View style={{ flex: 1 }}>
              <Text style={[type.headline, { fontSize: 15 }]}>
                Your program: {activeProgram.planName}
              </Text>
              <Text style={[type.footnote, { marginTop: 2 }]}>
                Week {weeksOn(activeProgram) + 1}
                {activeTotalWeeks ? ` of ${activeTotalWeeks}` : ''} — tap to see your set log.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
          </Pressable>
        )}

        <SectionHeader title="Pre-built programs" />
        {programCatalogue.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            isActive={activeProgram?.planId === plan.id}
            onPress={() => choosePlan(plan)}
          />
        ))}

        {customPlans.length > 0 && (
          <View style={{ marginTop: spacing.lg }}>
            <SectionHeader title="Your custom workouts" />
            {customPlans.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                isActive={activeProgram?.planId === plan.id}
                onPress={() => hopCheck(plan)}
                onDelete={() => confirmDelete(plan)}
              />
            ))}
          </View>
        )}

        <GlassCard onPress={() => router.push('/train/build')} style={{ marginTop: spacing.lg }}>
          <View style={styles.cardRow}>
            <View style={styles.cardIcon}>
              <Ionicons name="add" size={24} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={type.headline}>Build your own workout</Text>
              <Text style={[type.footnote, { marginTop: 2 }]}>
                Pick muscle groups and exercises
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
          </View>
        </GlassCard>
      </ScrollView>
    </View>
  );
}

function PlanCard({
  plan,
  isActive,
  onPress,
  onDelete,
}: {
  plan: WorkoutPlan;
  isActive: boolean;
  onPress: () => void;
  onDelete?: () => void;
}) {
  return (
    <View style={{ marginBottom: 12 }}>
      <GlassCard onPress={onPress}>
        <View style={styles.cardRow}>
          <View style={styles.cardIcon}>
            <Ionicons
              name={plan.isCustom ? 'construct-outline' : 'barbell'}
              size={22}
              color={colors.primary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={type.headline} numberOfLines={1}>
                {plan.name}
              </Text>
              {isActive && <Ionicons name="flag" size={14} color={colors.green} />}
            </View>
            {!!plan.author && (
              <Text style={[type.caption, { color: colors.primary, marginTop: 2 }]}>
                {plan.author}
              </Text>
            )}
            <View style={styles.badgeRow}>
              {plan.difficulty && (
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: `${difficultyColor[plan.difficulty]}26` },
                  ]}
                >
                  <Text
                    style={[type.caption, { color: difficultyColor[plan.difficulty] }]}
                  >
                    {experienceLabels[plan.difficulty]}
                  </Text>
                </View>
              )}
              <Text style={type.footnote} numberOfLines={1}>
                {plan.description ?? `${plan.daysPerWeek} days/week`}
              </Text>
            </View>
          </View>
          {onDelete ? (
            <Ionicons
              name="trash-outline"
              size={19}
              color={colors.textTertiary}
              onPress={onDelete}
            />
          ) : (
            <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
          )}
        </View>
      </GlassCard>
    </View>
  );
}

const styles = StyleSheet.create({
  activeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.greenSoft,
    borderWidth: 1,
    borderColor: 'rgba(48, 209, 88, 0.35)',
    borderRadius: radius.card,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 5 },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 7,
  },
});
