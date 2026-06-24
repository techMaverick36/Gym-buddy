import { Alert } from 'react-native';

import { PersonalRecord, WorkoutPlan } from '../types';

/**
 * Confirm deleting a custom workout, offering to also clear the personal
 * records that belong to it. "Belong to it" = the exercise has a PR and is in
 * no OTHER custom workout the user is keeping — so a PR for an exercise shared
 * with another workout is never lost by surprise.
 */
export function confirmDeleteWorkout(opts: {
  plan: WorkoutPlan;
  /** All custom plans (including this one) — used to find shared exercises. */
  customPlans: WorkoutPlan[];
  prs: PersonalRecord[];
  deletePlan: (id: string) => void;
  deletePRs: (exerciseIds: string[]) => void;
  onDone?: () => void;
}) {
  const { plan, customPlans, prs, deletePlan, deletePRs, onDone } = opts;

  const usedElsewhere = new Set(
    customPlans
      .filter((p) => p.id !== plan.id)
      .flatMap((p) => p.exercises.map((e) => e.exerciseId)),
  );
  const linkedPrIds = plan.exercises
    .map((e) => e.exerciseId)
    .filter((id) => prs.some((pr) => pr.exerciseId === id) && !usedElsewhere.has(id));

  const finish = (alsoRecords: boolean) => {
    if (alsoRecords && linkedPrIds.length > 0) deletePRs(linkedPrIds);
    deletePlan(plan.id);
    onDone?.();
  };

  if (linkedPrIds.length === 0) {
    Alert.alert('Delete workout?', plan.name, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => finish(false) },
    ]);
    return;
  }

  Alert.alert(
    'Delete workout?',
    `${plan.name} has ${linkedPrIds.length} personal record${linkedPrIds.length === 1 ? '' : 's'} set only in it. Delete ${linkedPrIds.length === 1 ? 'it' : 'them'} too?`,
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Keep records', onPress: () => finish(false) },
      { text: 'Delete records too', style: 'destructive', onPress: () => finish(true) },
    ],
  );
}
