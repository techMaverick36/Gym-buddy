import { useState } from 'react';

/** One selected exercise in a workout being built — ordered, with its own
 *  set/rep counts so different exercises can have different volumes (#1). */
export interface Pick {
  id: string;
  name: string;
  sets: number;
  reps: number;
}

const DEFAULT: Pick = { id: '', name: '', sets: 3, reps: 10 };

/**
 * Ordered selection state for the workout builders. An array (not a map) so the
 * order is the workout order and can be reordered before saving (#7).
 */
export function usePicks(initial: Pick[] = []) {
  const [picks, setPicks] = useState<Pick[]>(initial);

  const has = (id: string) => picks.some((p) => p.id === id);

  const add = (id: string, name: string) =>
    setPicks((ps) => (ps.some((p) => p.id === id) ? ps : [...ps, { ...DEFAULT, id, name }]));

  const toggle = (id: string, name: string) =>
    setPicks((ps) =>
      ps.some((p) => p.id === id)
        ? ps.filter((p) => p.id !== id)
        : [...ps, { ...DEFAULT, id, name }],
    );

  const setSets = (id: string, sets: number) =>
    setPicks((ps) => ps.map((p) => (p.id === id ? { ...p, sets } : p)));

  const setReps = (id: string, reps: number) =>
    setPicks((ps) => ps.map((p) => (p.id === id ? { ...p, reps } : p)));

  const remove = (id: string) => setPicks((ps) => ps.filter((p) => p.id !== id));

  const move = (id: string, dir: -1 | 1) =>
    setPicks((ps) => {
      const i = ps.findIndex((p) => p.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= ps.length) return ps;
      const next = [...ps];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return { picks, add, has, toggle, setSets, setReps, remove, move };
}
