import { SetLog, WorkoutSession, dayKey, todayKey } from '../types';

/**
 * The per-workout set log (Setgraph-style): every set ever logged for an
 * exercise, grouped by day, with a latest-vs-previous day comparison so
 * progress is visible at a glance.
 */

/** A logged set plus where it lives, so it can be edited or deleted. */
export interface SetRef {
  sessionId: string;
  setIndex: number;
  set: SetLog;
}

export interface DayLog {
  /** YYYY-MM-DD of the session day. */
  date: string;
  sets: SetRef[];
}

export interface DaySummary {
  sets: number;
  reps: number;
  /** Total volume in kg (Σ reps × weight). */
  volumeKg: number;
  /** Average kg per rep; 0 when no weighted reps. */
  kgPerRep: number;
}

/** All sets logged for an exercise, grouped by day, newest day first. */
export function exerciseDayLogs(history: WorkoutSession[], exerciseId: string): DayLog[] {
  const byDay = new Map<string, SetRef[]>();
  for (const session of history) {
    const exercise = session.exercises.find((e) => e.exerciseId === exerciseId);
    if (!exercise || exercise.sets.length === 0) continue;
    const date = dayKey(session.completedAt ?? session.startedAt);
    const refs = exercise.sets.map((set, setIndex) => ({
      sessionId: session.id,
      setIndex,
      set,
    }));
    byDay.set(date, [...(byDay.get(date) ?? []), ...refs]);
  }
  return [...byDay.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([date, sets]) => ({ date, sets }));
}

export function summarizeDay(day: DayLog): DaySummary {
  const reps = day.sets.reduce((sum, r) => sum + r.set.reps, 0);
  const volumeKg = day.sets.reduce((sum, r) => sum + r.set.reps * r.set.weightKg, 0);
  return {
    sets: day.sets.length,
    reps,
    volumeKg,
    kgPerRep: reps > 0 ? volumeKg / reps : 0,
  };
}

/** Most recent day an exercise was logged, or null if never. */
export function lastLoggedDate(history: WorkoutSession[], exerciseId: string): string | null {
  let latest: string | null = null;
  for (const session of history) {
    const exercise = session.exercises.find((e) => e.exerciseId === exerciseId);
    if (!exercise || exercise.sets.length === 0) continue;
    const date = dayKey(session.completedAt ?? session.startedAt);
    if (!latest || date > latest) latest = date;
  }
  return latest;
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/** "Today" / "Yesterday" / "Thu, 4 Jun 2026" for a YYYY-MM-DD key. */
export function dayLabel(date: string): string {
  const today = todayKey();
  if (date === today) return 'Today';
  if (date === todayKey(new Date(Date.now() - 24 * 3600_000))) return 'Yesterday';
  const d = new Date(`${date}T12:00:00`);
  return `${DAY_NAMES[d.getDay()]}, ${d.getDate()} ${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
}

/** "10:19" local time for a set's timestamp; null for pre-timestamp sets. */
export function setTimeLabel(set: SetLog): string | null {
  if (!set.at) return null;
  const d = new Date(set.at);
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
}
