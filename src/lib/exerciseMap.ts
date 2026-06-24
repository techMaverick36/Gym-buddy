import AsyncStorage from '@react-native-async-storage/async-storage';

import { API_BASE } from './api';

/**
 * Translates between local exercise names and the backend's Mongo ObjectIds.
 *  - nameToId: mirroring a workout up (local name → backend id).
 *  - idToName: restoring history down (backend id → name → local exercise).
 *
 * Exercises the backend doesn't know (custom or unseeded) have no id and are
 * skipped by callers. GET /exercises is public, so this works before sign-in.
 * Network-first with an AsyncStorage fallback, memoised for the app session.
 */
const CACHE_KEY = 'gb-exercise-maps-v2';

const norm = (s: string) => s.trim().toLowerCase();

/** Known local→backend name differences (local name → backend name). */
const ALIASES: Record<string, string> = {
  'dumbbell curl': 'dumbbell bicep curl',
};

export interface ExerciseMaps {
  nameToId: Record<string, string>;
  idToName: Record<string, string>;
}

let memo: ExerciseMaps | null = null;
let inflight: Promise<ExerciseMaps> | null = null;

function build(list: { _id: string; name: string }[]): ExerciseMaps {
  const nameToId: Record<string, string> = {};
  const idToName: Record<string, string> = {};
  for (const e of list) {
    nameToId[norm(e.name)] = e._id;
    idToName[e._id] = e.name;
  }
  return { nameToId, idToName };
}

async function fromCache(): Promise<ExerciseMaps | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as ExerciseMaps) : null;
  } catch {
    return null;
  }
}

async function fetchMaps(): Promise<ExerciseMaps> {
  const res = await fetch(`${API_BASE}/exercises`);
  const data = (await res.json()) as { exercises: { _id: string; name: string }[] };
  const maps = build(data.exercises);
  AsyncStorage.setItem(CACHE_KEY, JSON.stringify(maps)).catch(() => {});
  return maps;
}

/** Load the maps (memory → network → cached). Empty maps on total failure. */
export async function ensureExerciseMaps(): Promise<ExerciseMaps> {
  if (memo) return memo;
  if (!inflight) {
    inflight = (async () => {
      try {
        memo = await fetchMaps();
      } catch {
        memo = (await fromCache()) ?? { nameToId: {}, idToName: {} };
      }
      return memo;
    })();
  }
  try {
    return await inflight;
  } finally {
    inflight = null;
  }
}

/** Backend ObjectId for a local exercise name, or undefined if unknown. */
export function backendIdForName(maps: ExerciseMaps, name: string): string | undefined {
  const key = norm(name);
  return maps.nameToId[key] ?? maps.nameToId[ALIASES[key]];
}

/** Backend exercise name for an ObjectId, or undefined if unknown. */
export function backendNameForId(maps: ExerciseMaps, id: string): string | undefined {
  return maps.idToName[id];
}
