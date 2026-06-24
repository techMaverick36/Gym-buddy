import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { exerciseCatalogue } from '../data/exercises';
import { ActiveProgram, Exercise, WorkoutPlan } from '../types';

/**
 * Programs, today's workout, and custom content. Mirrors the Flutter app:
 * committing to a program tracks it for the anti-hopping guard; the
 * muscle-group builder writes one-off plans into todayPlan.
 */
interface ProgramState {
  todayPlan: WorkoutPlan | null;
  activeProgram: ActiveProgram | null;
  customPlans: WorkoutPlan[];
  customExercises: Exercise[];
  /** Per-plan order exercises were actually trained in last time — so the
   *  workout reopens the way the user works through it, not just plan order. */
  exerciseOrder: Record<string, string[]>;
  /** Weekly schedule: JS weekday (0=Sun … 6=Sat) → planId. Drives "Today's
   *  workout" so the same plan recurs on its assigned day, every week. */
  schedule: Record<number, string>;

  setTodayPlan: (plan: WorkoutPlan) => void;
  startProgram: (plan: WorkoutPlan) => void;
  saveCustomPlan: (plan: WorkoutPlan) => void;
  deleteCustomPlan: (id: string) => void;
  recordExerciseOrder: (planId: string, exerciseIds: string[]) => void;
  /** Assign a plan to a weekday (replaces whatever was there). */
  assignToDay: (weekday: number, planId: string) => void;
  /** Clear a weekday's assignment. */
  clearDay: (weekday: number) => void;
  addCustomExercise: (input: {
    name: string;
    muscleGroups: string[];
    equipment?: string;
  }) => Exercise;
  reset: () => void;
}

export const useProgramStore = create<ProgramState>()(
  persist(
    (set, get) => ({
      todayPlan: null,
      activeProgram: null,
      customPlans: [],
      customExercises: [],
      exerciseOrder: {},
      schedule: {},

      setTodayPlan: (plan) => set({ todayPlan: plan }),

      assignToDay: (weekday, planId) =>
        set((s) => ({ schedule: { ...s.schedule, [weekday]: planId } })),

      clearDay: (weekday) =>
        set((s) => {
          const schedule = { ...s.schedule };
          delete schedule[weekday];
          return { schedule };
        }),

      recordExerciseOrder: (planId, exerciseIds) =>
        set((s) => ({
          exerciseOrder: { ...s.exerciseOrder, [planId]: exerciseIds },
        })),

      startProgram: (plan) => {
        const current = get().activeProgram;
        const program: ActiveProgram =
          current && current.planId === plan.id
            ? current // re-selecting keeps the original start date
            : {
                planId: plan.id,
                planName: plan.name,
                startedAt: new Date().toISOString(),
                switchCount: current ? current.switchCount + 1 : 0,
              };
        set({ activeProgram: program, todayPlan: plan });
      },

      saveCustomPlan: (plan) =>
        set((s) => ({
          customPlans: [...s.customPlans.filter((p) => p.id !== plan.id), plan],
        })),

      deleteCustomPlan: (id) =>
        set((s) => {
          // Also strip it from any weekdays it was scheduled on.
          const schedule = Object.fromEntries(
            Object.entries(s.schedule).filter(([, planId]) => planId !== id),
          );
          return { customPlans: s.customPlans.filter((p) => p.id !== id), schedule };
        }),

      addCustomExercise: ({ name, muscleGroups, equipment }) => {
        const exercise: Exercise = {
          id: `custom-${Date.now()}`,
          name: name.trim(),
          muscleGroups,
          equipment,
          instructions: [],
          isCustom: true,
        };
        set((s) => ({ customExercises: [...s.customExercises, exercise] }));
        return exercise;
      },

      reset: () =>
        set({
          todayPlan: null,
          activeProgram: null,
          customPlans: [],
          customExercises: [],
          exerciseOrder: {},
          schedule: {},
        }),
    }),
    { name: 'spotter-program', storage: createJSONStorage(() => AsyncStorage) },
  ),
);

/** Custom exercises first, then the built-in catalogue. */
export const useExerciseLibrary = (): Exercise[] => {
  const custom = useProgramStore((s) => s.customExercises);
  return [...custom, ...exerciseCatalogue];
};
