import { exerciseCatalogue } from '../data/exercises';
import { BodyWeightEntry, PersonalRecord, Streak, WorkoutSession } from '../types';
import { api } from './api';
import { backendNameForId, ensureExerciseMaps } from './exerciseMap';
import { auth } from './firebase';

/**
 * Reads training data back from the backend so a fresh install / new device
 * restores past workouts, PRs, weigh-ins, and streak. The local store stays
 * authoritative — the caller only hydrates fields that are currently empty,
 * so this never clobbers on-device data. Never throws; returns null on
 * failure (offline, demo, or backend asleep).
 */
export interface RestorePayload {
  history: WorkoutSession[];
  prs: PersonalRecord[];
  bodyweight: BodyWeightEntry[];
  streak: Streak;
}

// Backend exercise name → local catalogue slug, so restored data keys the same
// way locally-created data does.
const nameToLocalSlug: Record<string, string> = {};
for (const e of exerciseCatalogue) nameToLocalSlug[e.name.trim().toLowerCase()] = e.id;
const localSlug = (name: string | undefined, fallback: string): string =>
  (name && nameToLocalSlug[name.trim().toLowerCase()]) || fallback;

interface BackendSet {
  reps: number;
  weightKg: number;
  completedAt?: string;
}
interface BackendSession {
  _id: string;
  date: string;
  startedAt?: string;
  completedAt?: string;
  completed: boolean;
  durationSeconds?: number;
  exercises: { exerciseId: string; sets: BackendSet[] }[];
}
interface BackendPR {
  exerciseId: { _id: string; name: string } | string;
  weightKg: number;
  reps: number;
  achievedAt?: string;
}

export async function fetchBackendData(): Promise<RestorePayload | null> {
  if (!auth.currentUser) return null; // demo — nothing to restore

  try {
    const maps = await ensureExerciseMaps();
    const [sessionsRes, prsRes, bwRes, dash] = await Promise.all([
      api<{ sessions: BackendSession[] }>('/sessions?limit=200'),
      api<{ prs: BackendPR[] }>('/prs'),
      api<{ logs: { weightKg: number; loggedAt: string }[] }>('/bodyweight'),
      api<{ streak: Streak }>('/dashboard').catch(() => null),
    ]);

    const history: WorkoutSession[] = (sessionsRes.sessions ?? [])
      .filter((s) => s.completed)
      .map((s) => ({
        id: s._id,
        startedAt: s.startedAt ?? s.date,
        completedAt: s.completedAt,
        durationSeconds: s.durationSeconds ?? 0,
        exercises: (s.exercises ?? []).map((e) => {
          const id = String(e.exerciseId);
          const name = backendNameForId(maps, id) ?? 'Exercise';
          return {
            exerciseId: localSlug(name, id),
            name,
            sets: (e.sets ?? []).map((st, i) => ({
              setNumber: i + 1,
              reps: st.reps,
              weightKg: st.weightKg,
              at: st.completedAt,
            })),
          };
        }),
      }));

    const prs: PersonalRecord[] = (prsRes.prs ?? []).map((p) => {
      const populated = typeof p.exerciseId === 'object' ? p.exerciseId : undefined;
      const name = populated?.name;
      const id = populated?._id ?? String(p.exerciseId);
      return {
        exerciseId: localSlug(name, id),
        exerciseName: name ?? 'Exercise',
        weightKg: p.weightKg,
        reps: p.reps,
        achievedAt: p.achievedAt,
      };
    });

    const bodyweight: BodyWeightEntry[] = (bwRes.logs ?? []).map((l) => ({
      weightKg: l.weightKg,
      recordedAt: l.loggedAt,
    }));

    const streak: Streak = {
      current: dash?.streak?.current ?? 0,
      longest: dash?.streak?.longest ?? 0,
      lastWorkoutDate: dash?.streak?.lastWorkoutDate ?? null,
    };

    return { history, prs, bodyweight, streak };
  } catch {
    return null;
  }
}
