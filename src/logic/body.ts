import { Exercise, WorkoutSession } from '../types';
import { muscleRecoveryHours } from './orientation';

/**
 * The Body page data layer: per-muscle recovery status derived from session
 * history (exerciseId → muscle tags via the library) and the orientation
 * recovery windows. Pure functions — the upgrade to an SVG anatomy body
 * swaps the presentation only.
 */

export type RecoveryState = 'just_trained' | 'recovering' | 'rested';

export interface MuscleStatus {
  /** Lowercase muscle tag ('chest', 'quads', …). */
  muscle: string;
  /** Display name for the tile. */
  label: string;
  /** Builder muscle group this belongs to ('Legs', 'Arms', …). */
  builderGroup: string;
  state: RecoveryState;
  lastTrainedAt: string | null;
  /** Hours since last trained; null if never. */
  hoursSince: number | null;
  recoveryHours: number;
  /** Hours until fully rested; 0 when rested or never trained. */
  readyInHours: number;
}

/** The grid, in display order: muscle tag → [label, builder group]. */
const grid: [string, string, string][] = [
  ['chest', 'Chest', 'Chest'],
  ['back', 'Back', 'Back'],
  ['shoulders', 'Shoulders', 'Shoulders'],
  ['biceps', 'Biceps', 'Arms'],
  ['triceps', 'Triceps', 'Arms'],
  ['core', 'Core', 'Core'],
  ['quads', 'Quads', 'Legs'],
  ['glutes', 'Glutes', 'Legs'],
  ['hamstrings', 'Hamstrings', 'Legs'],
  ['calves', 'Calves', 'Legs'],
];

/** Display-level tags (used by custom exercises) → the grid muscles they hit. */
const tagExpansion: Record<string, string[]> = {
  legs: ['quads', 'glutes', 'hamstrings', 'calves'],
  arms: ['biceps', 'triceps'],
  abs: ['core'],
  obliques: ['core'],
  forearms: ['biceps'],
  lats: ['back'],
  traps: ['back'],
};

const expandTag = (tag: string): string[] => {
  const t = tag.toLowerCase();
  if (grid.some(([muscle]) => muscle === t)) return [t];
  return tagExpansion[t] ?? [];
};

export function computeMuscleStatus(
  history: WorkoutSession[],
  library: Exercise[],
  now: Date = new Date(),
): MuscleStatus[] {
  const tagsById = new Map(library.map((e) => [e.id, e.muscleGroups]));

  // Most recent completed-session time per grid muscle.
  const lastTrained = new Map<string, number>();
  for (const session of history) {
    const at = new Date(session.completedAt ?? session.startedAt).getTime();
    for (const exercise of session.exercises) {
      // Skip exercises with no logged work or no longer in the library.
      if (exercise.sets.length === 0) continue;
      for (const tag of tagsById.get(exercise.exerciseId) ?? []) {
        for (const muscle of expandTag(tag)) {
          if (at > (lastTrained.get(muscle) ?? 0)) lastTrained.set(muscle, at);
        }
      }
    }
  }

  return grid.map(([muscle, label, builderGroup]) => {
    const recoveryHours = muscleRecoveryHours(muscle);
    const at = lastTrained.get(muscle);
    if (!at) {
      return {
        muscle,
        label,
        builderGroup,
        state: 'rested' as const,
        lastTrainedAt: null,
        hoursSince: null,
        recoveryHours,
        readyInHours: 0,
      };
    }
    const hoursSince = (now.getTime() - at) / 3600_000;
    const state: RecoveryState =
      hoursSince < recoveryHours * 0.5
        ? 'just_trained'
        : hoursSince < recoveryHours
          ? 'recovering'
          : 'rested';
    return {
      muscle,
      label,
      builderGroup,
      state,
      lastTrainedAt: new Date(at).toISOString(),
      hoursSince,
      recoveryHours,
      readyInHours: Math.max(0, Math.ceil(recoveryHours - hoursSince)),
    };
  });
}

const hoursLabel = (hours: number): string => {
  if (hours < 1) return 'under 1h';
  if (hours < 48) return `${Math.round(hours)}h`;
  return `${Math.round(hours / 24)}d`;
};

/** "trained 4h ago · ready in 44h" / "rested" / "not trained yet". */
export function statusLine(status: MuscleStatus): string {
  if (status.hoursSince === null) return 'Not trained yet — fresh';
  const ago = `trained ${hoursLabel(status.hoursSince)} ago`;
  return status.state === 'rested' ? `${ago} · rested` : `${ago} · ready in ${status.readyInHours}h`;
}

/** Coach suggestion for the top of the page, in the Kampala Gym Rat voice. */
export function bodyCoachLine(statuses: MuscleStatus[]): string {
  const trainedBefore = statuses.some((s) => s.lastTrainedAt !== null);
  if (!trainedBefore) {
    return 'Clean slate, boss — every muscle is fresh. Pick one and make it remember today. Tugende!';
  }

  // Rested builder groups, favouring ones that have actually been trained
  // before (those are the ones being neglected while others work).
  const rested = statuses.filter((s) => s.state === 'rested');
  if (rested.length === 0) {
    return 'Whole body is rebuilding, mukwano — recovery is where the muscle is made. Stretch, eat, sleep. Tomorrow we go again.';
  }
  const groups = [...new Set(rested.map((s) => s.builderGroup))];
  if (groups.length === 1) {
    return `${groups[0]} ${groups[0] === 'Legs' || groups[0] === 'Arms' ? 'are' : 'is'} rested, mukwano — tap the green tile and let's go to work.`;
  }
  return `${groups.slice(0, 3).join(', ')} are rested and waiting, boss. Tap a green tile to build today's session.`;
}
