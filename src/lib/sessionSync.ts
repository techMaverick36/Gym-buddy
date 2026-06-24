import { SetLog, WorkoutSession } from '../types';
import { NoSessionError, api } from './api';
import { backendIdForName, ensureExerciseMaps } from './exerciseMap';
import { auth } from './firebase';

/**
 * Best-effort mirror of a completed workout to the backend so training data
 * survives a reinstall and syncs across devices. The local store stays the
 * source of truth — this runs in the background, never blocks the UI, and
 * never throws. Backend re-runs PR/streak/coach server-side; we ignore that
 * response (the app already computed everything locally).
 *
 * Exercises the backend doesn't know are skipped; their sets stay local-only.
 */
export async function mirrorCompletedSession(session: WorkoutSession): Promise<void> {
  if (!auth.currentUser) return; // demo mode — nothing to sync

  try {
    const maps = await ensureExerciseMaps();

    const mapped: { id: string; sets: SetLog[] }[] = [];
    for (const ex of session.exercises) {
      const id = backendIdForName(maps, ex.name);
      if (id && ex.sets.length > 0) mapped.push({ id, sets: ex.sets });
    }
    if (mapped.length === 0) return;

    // 1. Open a session (omit planId — local ids aren't backend ObjectIds).
    const { session: created } = await api<{ session: { _id: string } }>('/sessions', {
      method: 'POST',
      body: { date: session.startedAt },
    });
    const id = created._id;

    // 2. Log each set (backend appends per call — no bulk endpoint).
    for (const ex of mapped) {
      for (const set of ex.sets) {
        await api(`/sessions/${id}`, {
          method: 'PATCH',
          body: { exerciseId: ex.id, reps: set.reps, weightKg: set.weightKg },
        });
      }
    }

    // 3. Complete (server-side PR/streak/coach run here; response ignored).
    await api(`/sessions/${id}/complete`, { method: 'POST' });
  } catch (e) {
    if (e instanceof NoSessionError) return;
    // Swallow everything else — local data is saved; the mirror is best-effort.
  }
}
