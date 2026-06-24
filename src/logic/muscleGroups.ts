import { Exercise } from '../types';

/** Display muscle groups → the lowercase tags they cover. */
export const muscleGroupFilters: Record<string, string[]> = {
  Chest: ['chest'],
  Back: ['back', 'lats', 'traps'],
  Legs: ['legs', 'quads', 'glutes', 'hamstrings', 'calves'],
  Shoulders: ['shoulders'],
  Arms: ['arms', 'biceps', 'triceps', 'forearms'],
  Core: ['core', 'abs', 'obliques'],
};

export const muscleGroupNames = Object.keys(muscleGroupFilters);

export function exerciseMatchesGroup(exercise: Exercise, displayGroup: string): boolean {
  const tags = muscleGroupFilters[displayGroup] ?? [];
  return exercise.muscleGroups.some((g) => tags.includes(g.toLowerCase()));
}
