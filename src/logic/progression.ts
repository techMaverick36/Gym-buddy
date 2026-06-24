import { Ionicons } from '@expo/vector-icons';

import { FitnessGoal } from '../types';
import { DayLog } from './workoutLog';

/**
 * The coach's progression call for one exercise: read the user's last session
 * against their goal and tell them the single next move — add weight, add
 * reps, or groove the current load. This is the "how do I get better" advice
 * that a plain set log doesn't give.
 */

export interface ProgressionAdvice {
  icon: keyof typeof Ionicons.glyphMap;
  /** push = add load/reps, hold = consolidate, celebrate = just beat it. */
  tone: 'push' | 'hold' | 'celebrate';
  headline: string;
  detail: string;
}

interface TopSet {
  reps: number;
  weightKg: number;
}

/** Heaviest set of the day (ties broken by reps) — the work set we coach off. */
function topSet(day: DayLog): TopSet | null {
  let best: TopSet | null = null;
  for (const { set } of day.sets) {
    if (
      !best ||
      set.weightKg > best.weightKg ||
      (set.weightKg === best.weightKg && set.reps > best.reps)
    ) {
      best = { reps: set.reps, weightKg: set.weightKg };
    }
  }
  return best;
}

/** Goal → the working rep range we push them across before adding load. */
function repRange(goal?: FitnessGoal): { floor: number; ceiling: number } {
  switch (goal) {
    case 'build_muscle':
      return { floor: 8, ceiling: 12 };
    case 'lose_weight':
      return { floor: 12, ceiling: 20 };
    case 'get_fit':
    case 'stay_active':
    default:
      return { floor: 10, ceiling: 15 };
  }
}

const goalWord: Record<FitnessGoal, string> = {
  build_muscle: 'building muscle',
  lose_weight: 'leaning out',
  get_fit: 'getting fit',
  stay_active: 'staying active',
};

const fmtKg = (kg: number) => (Number.isInteger(kg) ? `${kg}` : kg.toFixed(1));

export function progressionAdvice(opts: {
  goal?: FitnessGoal;
  isCompound: boolean;
  latest: DayLog | null;
  previous: DayLog | null;
}): ProgressionAdvice | null {
  const { goal, isCompound, latest, previous } = opts;
  const top = latest ? topSet(latest) : null;
  if (!latest || !top) return null;

  const { floor, ceiling } = repRange(goal);
  const increment = isCompound ? 5 : 2.5; // big lifts can take a bigger jump
  const forGoal = goal ? ` for ${goalWord[goal]}` : '';

  // How did this session compare with the one before?
  const prevTop = previous ? topSet(previous) : null;
  const beatWeight = !!prevTop && top.weightKg > prevTop.weightKg;
  const beatReps =
    !!prevTop && top.weightKg === prevTop.weightKg && top.reps > prevTop.reps;
  const sinceLast = beatWeight
    ? ' You already added weight since last time — strong.'
    : beatReps
      ? ' Reps are climbing since last time — keep it up.'
      : '';

  // Bodyweight movements progress by reps, then by difficulty.
  if (top.weightKg <= 0) {
    if (top.reps >= ceiling) {
      return {
        icon: 'barbell-outline',
        tone: 'push',
        headline: 'Time to make it harder',
        detail: `You're past ${ceiling} clean reps with just bodyweight. Add load — a band, a plate, a loaded backpack — or a tougher variation, and drop back to ${floor}. Tukola!`,
      };
    }
    return {
      icon: 'repeat',
      tone: 'push',
      headline: `Aim for ${Math.min(top.reps + 2, ceiling)} reps next time`,
      detail: `Add a rep or two per set until you own ${ceiling}, then we make the movement harder.${sinceLast}`,
    };
  }

  // Hit the top of the range → add weight.
  if (top.reps >= ceiling) {
    return {
      icon: 'trending-up',
      tone: 'push',
      headline: `Add ${fmtKg(increment)} kg next session`,
      detail: `You hit ${top.reps} reps at ${fmtKg(top.weightKg)} kg — top of your ${floor}–${ceiling} range${forGoal}. Move to ${fmtKg(
        top.weightKg + increment,
      )} kg and build back up from ${floor}.${sinceLast}`,
    };
  }

  // In range → chase reps toward the ceiling.
  if (top.reps >= floor) {
    return {
      icon: 'repeat',
      tone: beatWeight || beatReps ? 'celebrate' : 'push',
      headline: `Push toward ${ceiling} reps`,
      detail: `Stay at ${fmtKg(top.weightKg)} kg and add reps until you reach ${ceiling} across your sets — then the weight goes up ${fmtKg(
        increment,
      )} kg.${sinceLast}`,
    };
  }

  // Below the range → consolidate the load before adding more.
  return {
    icon: 'flag-outline',
    tone: 'hold',
    headline: `Groove ${fmtKg(top.weightKg)} kg first`,
    detail: `Aim for ${floor} clean, controlled reps at this weight before adding load. Form first, ego later — that's the Gym Buddy way.`,
  };
}
