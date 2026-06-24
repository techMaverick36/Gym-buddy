import { useProfileStore } from '../stores/profile';
import { useProgramStore } from '../stores/program';
import { useSessionStore } from '../stores/session';
import { fetchBackendData } from './backendRestore';
import { auth } from './firebase';
import { fetchBackendProfile } from './profileSync';
import { consumePendingReferral } from './referrals';

/**
 * Account isolation. If the Firebase user that just signed in differs from the
 * last one on this device, wipe the previous account's local data so it can't
 * bleed into the new account: the training log (history/PRs/bodyweight/streak)
 * AND program content (custom plans, custom exercises, schedule, active +
 * today's plan). The backend restore then re-hydrates the correct account.
 * Same-user re-login keeps local data. Must run on EVERY auth-establishing
 * path — login, Google, and email signup.
 */
export function syncAccountData(): void {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  const profile = useProfileStore.getState();
  if (profile.lastUid !== uid) {
    useSessionStore.getState().reset();
    useProgramStore.getState().reset(); // custom workouts/exercises/schedule
    profile.clearProfile(); // drop the previous account's profile, not just its session
    profile.setLastUid(uid);
  }
}

/**
 * On a fresh device, pull training data back from the backend. Fire-and-forget:
 * routing doesn't wait on it, and the store only fills empty fields, so a
 * device that already has data is left untouched.
 */
function restoreTrainingData() {
  const session = useSessionStore.getState();
  const alreadyHasData = session.history.length > 0 || session.prs.length > 0;
  if (alreadyHasData) return;
  fetchBackendData().then((data) => {
    if (data) useSessionStore.getState().hydrateFromBackend(data);
  });
}

/**
 * After ANY Firebase sign-in (email or Google): fetch the backend profile and
 * decide where the user lands. Registered → tabs with the canonical profile
 * (and a background data restore); never registered (404) → onboarding
 * (register fires at its end); backend unreachable → whatever the device has.
 */
export async function routeAfterSignIn(): Promise<'/(tabs)' | '/onboarding/name'> {
  syncAccountData(); // wipe a previous account's data before we hydrate
  const store = useProfileStore.getState();
  try {
    const remote = await fetchBackendProfile();
    if (remote) {
      store.setProfile(remote); // marks signed in + onboarded
      restoreTrainingData();
      consumePendingReferral(); // retry a code that couldn't be redeemed offline
      return '/(tabs)';
    }
    store.startSignup();
    return '/onboarding/name';
  } catch {
    store.setSignedIn(true);
    return store.profile ? '/(tabs)' : '/onboarding/name';
  }
}
