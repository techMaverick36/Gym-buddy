import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { CoachTrigger, coachLine } from '../data/coach';
import type { RestorePayload } from '../lib/backendRestore';
import { pushBodyWeight } from '../lib/profileSync';
import { mirrorCompletedSession } from '../lib/sessionSync';
import {
  BodyWeightEntry,
  dayKey,
  PersonalRecord,
  SetLog,
  Streak,
  todayKey,
  WorkoutPlan,
  WorkoutSession,
} from '../types';

export interface CompletionResult {
  session: WorkoutSession;
  streak: Streak;
  coachMessage: string;
  newPRs: PersonalRecord[];
}

/**
 * The training log: active session (survives app kills via persistence),
 * history, PRs, body weight, and the streak. Completing a session runs the
 * local post-workout flow — PR check → streak bump → coach message — which
 * is the same pipeline the backend runs server-side once it's wired.
 */
interface SessionState {
  session: WorkoutSession | null;
  history: WorkoutSession[];
  prs: PersonalRecord[];
  bodyweight: BodyWeightEntry[];
  streak: Streak;
  lastCompletion: CompletionResult | null;

  start: (plan: WorkoutPlan | null) => WorkoutSession;
  logSet: (exerciseId: string, exerciseName: string, reps: number, weightKg: number) => void;
  /** Replace an exercise's logged sets wholesale — lets the live screen add,
   *  remove, and edit set rows and stay the source of truth. Empty removes it. */
  setExerciseSets: (
    exerciseId: string,
    exerciseName: string,
    sets: { reps: number; weightKg: number }[],
  ) => void;
  /** Finish the session. PRs are only awarded when `awardPRs` is true — i.e.
   *  the workout was completed with every exercise wrapped (no rewards for
   *  bailing on an unfinished workout). Streak/history still count. */
  complete: (awardPRs?: boolean) => CompletionResult;
  abandon: () => void;
  /** Remove personal records for the given exercise ids (e.g. when the only
   *  workout they were set in is deleted). */
  deletePRs: (exerciseIds: string[]) => void;
  /** Drop an in-progress session left over from a previous day (so a new day
   *  starts a brand-new workout, not yesterday's resume). */
  pruneStaleSession: () => void;
  logBodyWeight: (weightKg: number) => void;
  /** Edit a logged set in a past session (the workout log page). */
  updateLoggedSet: (
    sessionId: string,
    exerciseId: string,
    setIndex: number,
    patch: { reps?: number; weightKg?: number },
  ) => void;
  /** Delete a logged set; empty exercises are removed with it. */
  deleteLoggedSet: (sessionId: string, exerciseId: string, setIndex: number) => void;
  /** Add a set outside a live session — appends to today's session for that
   *  exercise, or creates a small completed session if there is none. */
  addManualSet: (exerciseId: string, exerciseName: string, reps: number, weightKg: number) => void;
  completedToday: () => boolean;
  /** Restore from the backend on a fresh device — only fills empty fields so
   *  on-device data always wins (no clobber, no dedupe needed). */
  hydrateFromBackend: (payload: RestorePayload) => void;
  /** Wipe the training log (Privacy → clear on-device data). */
  reset: () => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      session: null,
      history: [],
      prs: [],
      bodyweight: [],
      streak: { current: 0, longest: 0, lastWorkoutDate: null },
      lastCompletion: null,

      start: (plan) => {
        const existing = get().session;
        // Resume only today's in-progress session; one left from a previous
        // day is stale — start fresh ("new day, new workout").
        if (existing && dayKey(existing.startedAt) === todayKey()) return existing;

        const session: WorkoutSession = {
          id: `local-${Date.now()}`,
          planId: plan?.id,
          planName: plan?.name,
          startedAt: new Date().toISOString(),
          durationSeconds: 0,
          exercises: [],
        };
        set({ session });
        return session;
      },

      logSet: (exerciseId, exerciseName, reps, weightKg) =>
        set((s) => {
          if (!s.session) return s;
          const exercises = [...s.session.exercises];
          const index = exercises.findIndex((e) => e.exerciseId === exerciseId);
          const log: SetLog = {
            setNumber: index >= 0 ? exercises[index].sets.length + 1 : 1,
            reps,
            weightKg,
            at: new Date().toISOString(),
          };
          if (index >= 0) {
            exercises[index] = { ...exercises[index], sets: [...exercises[index].sets, log] };
          } else {
            exercises.push({ exerciseId, name: exerciseName, sets: [log] });
          }
          return { session: { ...s.session, exercises } };
        }),

      setExerciseSets: (exerciseId, exerciseName, sets) =>
        set((s) => {
          if (!s.session) return s;
          const exercises = [...s.session.exercises];
          const idx = exercises.findIndex((e) => e.exerciseId === exerciseId);
          const prev = idx >= 0 ? exercises[idx].sets : [];
          const now = new Date().toISOString();
          // Preserve each set's original timestamp by position; stamp new ones.
          const setLogs: SetLog[] = sets.map((st, i) => ({
            setNumber: i + 1,
            reps: st.reps,
            weightKg: st.weightKg,
            at: prev[i]?.at ?? now,
          }));
          if (setLogs.length === 0) {
            if (idx >= 0) exercises.splice(idx, 1);
          } else if (idx >= 0) {
            exercises[idx] = { ...exercises[idx], sets: setLogs };
          } else {
            exercises.push({ exerciseId, name: exerciseName, sets: setLogs });
          }
          return { session: { ...s.session, exercises } };
        }),

      complete: (awardPRs = true) => {
        const { session, prs, streak } = get();
        if (!session) throw new Error('No active session');

        const completedAt = new Date();
        const finished: WorkoutSession = {
          ...session,
          completedAt: completedAt.toISOString(),
          durationSeconds: Math.round(
            (completedAt.getTime() - new Date(session.startedAt).getTime()) / 1000,
          ),
        };

        // 1. PR check — only for a fully-completed workout (no rewards for an
        //    unfinished one). Heaviest set per exercise vs the standing record.
        const newPRs: PersonalRecord[] = [];
        const updatedPRs = [...prs];
        for (const exercise of awardPRs ? finished.exercises : []) {
          const best = exercise.sets.reduce<SetLog | null>(
            (top, s) =>
              !top || s.weightKg > top.weightKg ||
              (s.weightKg === top.weightKg && s.reps > top.reps)
                ? s
                : top,
            null,
          );
          if (!best || best.weightKg <= 0) continue;

          const idx = updatedPRs.findIndex((p) => p.exerciseId === exercise.exerciseId);
          const standing = idx >= 0 ? updatedPRs[idx] : null;
          const isNew =
            !standing ||
            best.weightKg > standing.weightKg ||
            (best.weightKg === standing.weightKg && best.reps > standing.reps);
          if (!isNew) continue;

          const pr: PersonalRecord = {
            exerciseId: exercise.exerciseId,
            exerciseName: exercise.name,
            weightKg: best.weightKg,
            reps: best.reps,
            achievedAt: completedAt.toISOString(),
          };
          if (idx >= 0) updatedPRs[idx] = pr;
          else updatedPRs.push(pr);
          newPRs.push(pr);
        }

        // 2. Streak update (one bump per calendar day; reset on a skipped day).
        const today = todayKey(completedAt);
        let newStreak = streak;
        if (streak.lastWorkoutDate !== today) {
          const yesterday = todayKey(new Date(completedAt.getTime() - 24 * 3600 * 1000));
          const current = streak.lastWorkoutDate === yesterday ? streak.current + 1 : 1;
          newStreak = {
            current,
            longest: Math.max(streak.longest, current),
            lastWorkoutDate: today,
          };
        }

        // 3. Coach message — PR beats streak milestones beats plain completion.
        let trigger: CoachTrigger = 'workout_completed';
        if (newPRs.length > 0) trigger = 'new_pr';
        else if (newStreak.current === 30) trigger = 'streak_30';
        else if (newStreak.current === 7) trigger = 'streak_7';
        else if (newStreak.current === 3) trigger = 'streak_3';

        const result: CompletionResult = {
          session: finished,
          streak: newStreak,
          coachMessage: coachLine(trigger),
          newPRs,
        };

        set((s) => ({
          session: null,
          // The per-workout set log reads from here — keep a deep history.
          history: [finished, ...s.history].slice(0, 200),
          prs: updatedPRs,
          streak: newStreak,
          lastCompletion: result,
        }));

        // Best-effort backend mirror (background; no-op in demo mode).
        void mirrorCompletedSession(finished);

        return result;
      },

      abandon: () => set({ session: null }),

      deletePRs: (exerciseIds) =>
        set((s) => ({ prs: s.prs.filter((p) => !exerciseIds.includes(p.exerciseId)) })),

      pruneStaleSession: () =>
        set((s) =>
          s.session && dayKey(s.session.startedAt) !== todayKey()
            ? { session: null }
            : s,
        ),

      logBodyWeight: (weightKg) => {
        const recordedAt = new Date().toISOString();
        pushBodyWeight(weightKg, recordedAt); // syncs when signed in; no-op in demo
        set((s) => ({
          bodyweight: [{ weightKg, recordedAt }, ...s.bodyweight].slice(0, 30),
        }));
      },

      updateLoggedSet: (sessionId, exerciseId, setIndex, patch) =>
        set((s) => ({
          history: s.history.map((session) =>
            session.id !== sessionId
              ? session
              : {
                  ...session,
                  exercises: session.exercises.map((e) =>
                    e.exerciseId !== exerciseId
                      ? e
                      : {
                          ...e,
                          sets: e.sets.map((log, i) =>
                            i === setIndex ? { ...log, ...patch } : log,
                          ),
                        },
                  ),
                },
          ),
        })),

      deleteLoggedSet: (sessionId, exerciseId, setIndex) =>
        set((s) => ({
          history: s.history.map((session) =>
            session.id !== sessionId
              ? session
              : {
                  ...session,
                  exercises: session.exercises
                    .map((e) =>
                      e.exerciseId !== exerciseId
                        ? e
                        : { ...e, sets: e.sets.filter((_, i) => i !== setIndex) },
                    )
                    .filter((e) => e.sets.length > 0),
                },
          ),
        })),

      addManualSet: (exerciseId, exerciseName, reps, weightKg) =>
        set((s) => {
          const now = new Date();
          const today = todayKey(now);
          const log: SetLog = { setNumber: 1, reps, weightKg, at: now.toISOString() };

          const idx = s.history.findIndex(
            (h) => dayKey(h.completedAt ?? h.startedAt) === today,
          );
          if (idx >= 0) {
            const session = s.history[idx];
            const exercises = [...session.exercises];
            const exIdx = exercises.findIndex((e) => e.exerciseId === exerciseId);
            if (exIdx >= 0) {
              log.setNumber = exercises[exIdx].sets.length + 1;
              exercises[exIdx] = {
                ...exercises[exIdx],
                sets: [...exercises[exIdx].sets, log],
              };
            } else {
              exercises.push({ exerciseId, name: exerciseName, sets: [log] });
            }
            const history = [...s.history];
            history[idx] = { ...session, exercises };
            return { history };
          }

          // No session today — a tiny completed one holds the manual set.
          const manual: WorkoutSession = {
            id: `manual-${Date.now()}`,
            planName: 'Logged sets',
            startedAt: now.toISOString(),
            completedAt: now.toISOString(),
            durationSeconds: 0,
            exercises: [{ exerciseId, name: exerciseName, sets: [log] }],
          };
          return { history: [manual, ...s.history].slice(0, 200) };
        }),

      completedToday: () => {
        const today = todayKey();
        return get().history.some(
          (h) => h.completedAt && dayKey(h.completedAt) === today,
        );
      },

      hydrateFromBackend: (payload) =>
        set((s) => ({
          history: s.history.length > 0 ? s.history : payload.history,
          prs: s.prs.length > 0 ? s.prs : payload.prs,
          bodyweight: s.bodyweight.length > 0 ? s.bodyweight : payload.bodyweight,
          streak:
            s.streak.current > 0 || s.streak.longest > 0 ? s.streak : payload.streak,
        })),

      reset: () =>
        set({
          session: null,
          history: [],
          prs: [],
          bodyweight: [],
          streak: { current: 0, longest: 0, lastWorkoutDate: null },
          lastCompletion: null,
        }),
    }),
    { name: 'spotter-session', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
