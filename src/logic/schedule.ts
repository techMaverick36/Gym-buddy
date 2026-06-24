import { programCatalogue } from '../data/programs';
import { WorkoutPlan } from '../types';

/**
 * Weekly schedule helpers. Weekdays are JS `Date.getDay()` indices
 * (0 = Sunday … 6 = Saturday). The UI lists them Monday-first.
 */
export const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Weekday indices in Monday-first display order. */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

export const todayWeekday = (): number => new Date().getDay();

/** Resolve a planId to a plan from custom plans first, then the catalogue. */
export function resolvePlan(
  planId: string | undefined,
  customPlans: WorkoutPlan[],
): WorkoutPlan | undefined {
  if (!planId) return undefined;
  return (
    customPlans.find((p) => p.id === planId) ??
    programCatalogue.find((p) => p.id === planId)
  );
}
