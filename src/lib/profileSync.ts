import { Gender, Profile } from '../types';
import { ApiError, api } from './api';

/**
 * Profile sync with the backend (Phase 2). The backend is the source of truth
 * for registered users; the local store remains the working copy so the app
 * stays fully usable offline / in demo mode.
 *
 * Backend enum constraints the local Profile must be mapped into:
 *   gender: male | female | other        (no prefer_not_to_say)
 *   daysPerWeek: 2 | 3 | 4 | 5
 */

interface BackendUser {
  uid: string;
  name: string;
  email: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  heightCm: number;
  weightKg: number;
  goal: Profile['goal'];
  daysPerWeek: number;
  experienceLevel: Profile['experienceLevel'];
  referralCode: string;
}

const toGender = (g?: Gender): 'male' | 'female' | 'other' =>
  g === 'male' || g === 'female' ? g : 'other';

const toDaysPerWeek = (d?: number): number => Math.min(5, Math.max(2, d ?? 3));

/** Backend register body — required fields get sensible defaults if the
 *  onboarding step that collects them was skipped. */
function toRegisterBody(p: Profile) {
  return {
    name: p.name?.trim() || 'Athlete',
    age: p.age ?? 25,
    gender: toGender(p.gender),
    heightCm: p.heightCm ?? 170,
    weightKg: p.weightKg ?? 70,
    goal: p.goal ?? 'get_fit',
    daysPerWeek: toDaysPerWeek(p.daysPerWeek),
    experienceLevel: p.experienceLevel ?? 'beginner',
  };
}

function toProfile(u: BackendUser): Profile {
  return {
    name: u.name,
    email: u.email,
    age: u.age,
    gender: u.gender,
    heightCm: u.heightCm,
    weightKg: u.weightKg,
    goal: u.goal,
    daysPerWeek: u.daysPerWeek,
    experienceLevel: u.experienceLevel,
    referralCode: u.referralCode,
  };
}

/**
 * POST /auth/login — the registered profile, or null when the Firebase user
 * has no backend profile yet (404 → they need onboarding + register).
 * Network/server failures throw, so callers can fall back to local data.
 */
export async function fetchBackendProfile(): Promise<Profile | null> {
  try {
    const { user } = await api<{ user: BackendUser }>('/auth/login', { method: 'POST' });
    return toProfile(user);
  } catch (e) {
    if (e instanceof ApiError && e.statusCode === 404) return null;
    throw e;
  }
}

/**
 * POST /auth/register with the local profile. 409 (already registered) falls
 * back to fetching the existing profile. Returns the backend profile (with
 * its canonical referralCode) or null when offline/demo — never throws.
 */
export async function registerBackendProfile(profile: Profile): Promise<Profile | null> {
  try {
    const { user } = await api<{ user: BackendUser }>('/auth/register', {
      method: 'POST',
      body: toRegisterBody(profile),
    });
    return toProfile(user);
  } catch (e) {
    if (e instanceof ApiError && e.statusCode === 409) {
      return fetchBackendProfile().catch(() => null);
    }
    return null; // offline / demo — local profile stands until next sync
  }
}

/** Fields PATCH /users/me accepts (additionalProperties: false — send no extras). */
const EDITABLE = ['name', 'age', 'heightCm', 'weightKg', 'goal', 'daysPerWeek', 'experienceLevel'] as const;

/** Fire-and-forget PATCH /users/me with the editable subset of a profile patch. */
export function pushProfilePatch(patch: Partial<Profile>): void {
  const body: Record<string, unknown> = {};
  for (const key of EDITABLE) {
    if (patch[key] !== undefined) body[key] = patch[key];
  }
  if ('daysPerWeek' in body) body.daysPerWeek = toDaysPerWeek(body.daysPerWeek as number);
  if (Object.keys(body).length === 0) return;
  api('/users/me', { method: 'PATCH', body }).catch(() => {});
}

/** Fire-and-forget POST /bodyweight — weigh-ins sync when signed in. */
export function pushBodyWeight(weightKg: number, loggedAt?: string): void {
  api('/bodyweight', {
    method: 'POST',
    body: { weightKg, ...(loggedAt ? { loggedAt } : {}) },
  }).catch(() => {});
}
