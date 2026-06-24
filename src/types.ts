/** Core domain types — mirrors docs/WORKOUT_DATA_MODEL.md in the Flutter repo. */

export type FitnessGoal = 'build_muscle' | 'lose_weight' | 'get_fit' | 'stay_active';
export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';
export type Gender = 'male' | 'female' | 'other' | 'prefer_not_to_say';

export const goalLabels: Record<FitnessGoal, string> = {
  build_muscle: 'Build muscle',
  lose_weight: 'Lose weight',
  get_fit: 'Get fit',
  stay_active: 'Stay active',
};

export const experienceLabels: Record<ExperienceLevel, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export const experienceRank: Record<ExperienceLevel, number> = {
  beginner: 0,
  intermediate: 1,
  advanced: 2,
};

export interface Exercise {
  id: string;
  name: string;
  muscleGroups: string[];
  equipment?: string;
  instructions: string[];
  isCustom?: boolean;
}

export interface PlanExercise {
  exerciseId: string;
  name: string;
  sets: number;
  targetReps: number;
  restSeconds?: number;
}

export interface WorkoutPlan {
  id: string;
  name: string;
  description?: string;
  /** Attribution for famous-bodybuilder programs ("Inspired by Ronnie Coleman"). */
  author?: string;
  goal?: FitnessGoal;
  difficulty?: ExperienceLevel;
  daysPerWeek: number;
  /** Recommended commitment — the anti-hopping minimum. */
  weeks?: number;
  estimatedMinutes?: number;
  isCustom?: boolean;
  exercises: PlanExercise[];
}

export interface ActiveProgram {
  planId: string;
  planName: string;
  startedAt: string; // ISO
  switchCount: number;
}

export interface SetLog {
  setNumber: number;
  reps: number;
  weightKg: number;
  /** When the set was logged (ISO). Optional — older sessions predate it. */
  at?: string;
}

export interface SessionExercise {
  exerciseId: string;
  name: string;
  sets: SetLog[];
}

export interface WorkoutSession {
  id: string;
  planId?: string;
  planName?: string;
  startedAt: string; // ISO
  completedAt?: string;
  durationSeconds: number;
  exercises: SessionExercise[];
}

export interface PersonalRecord {
  exerciseId: string;
  exerciseName: string;
  weightKg: number;
  reps: number;
  achievedAt?: string;
}

export interface BodyWeightEntry {
  weightKg: number;
  recordedAt: string;
}

export interface Streak {
  current: number;
  longest: number;
  lastWorkoutDate: string | null; // YYYY-MM-DD
}

export interface Profile {
  name?: string;
  email?: string;
  age?: number;
  gender?: Gender;
  heightCm?: number;
  weightKg?: number;
  goal?: FitnessGoal;
  daysPerWeek: number;
  experienceLevel?: ExperienceLevel;
  referralCode: string;
}

export const weeksOn = (program: ActiveProgram): number =>
  Math.floor((Date.now() - new Date(program.startedAt).getTime()) / (7 * 24 * 3600 * 1000));

export const daysOn = (program: ActiveProgram): number =>
  Math.floor((Date.now() - new Date(program.startedAt).getTime()) / (24 * 3600 * 1000));

/** East Africa Time (UTC+3, no DST) — Gym Buddy's market. Day boundaries
 *  (streaks, "today", history buckets) are anchored to EAT so they roll at
 *  local midnight and stay consistent with the server, regardless of the
 *  device clock's timezone. */
const EAT_OFFSET_MS = 3 * 60 * 60 * 1000;

/** Calendar day (YYYY-MM-DD) in EAT for any instant (ISO string, ms, or Date). */
export const dayKey = (value: string | number | Date = new Date()): string =>
  new Date(new Date(value).getTime() + EAT_OFFSET_MS).toISOString().slice(0, 10);

/** Today's calendar day in EAT. */
export const todayKey = (d: Date = new Date()): string => dayKey(d);
