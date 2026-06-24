import AsyncStorage from '@react-native-async-storage/async-storage';
import { signOut } from 'firebase/auth';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { auth } from '../lib/firebase';
import { pushProfilePatch } from '../lib/profileSync';
import { Profile } from '../types';

/**
 * Auth + profile state. Firebase owns the session (screens sign in/up and
 * then call setSignedIn/setProfile); the backend profile is hydrated via
 * src/lib/postAuth + profileSync.
 */
interface ProfileState {
  signedIn: boolean;
  onboarded: boolean;
  profile: Profile | null;
  /** Answers collected across the onboarding flow. */
  draft: Partial<Profile>;
  /** Firebase uid of the last account established on this device — used to
   *  wipe a previous account's local training data when a new one signs in. */
  lastUid: string | null;
  /** A friend's referral code entered during onboarding. Redeemed against the
   *  backend once the user is registered, then cleared. */
  pendingReferralCode: string | null;

  /** Set by the screens after a Firebase sign-in/up succeeds. */
  setSignedIn: (value: boolean) => void;
  setLastUid: (uid: string | null) => void;
  setPendingReferralCode: (code: string | null) => void;
  /** Hydrate from the backend profile (login fetch / post-register). */
  setProfile: (profile: Profile) => void;
  startSignup: () => void;
  setDraft: (patch: Partial<Profile>) => void;
  completeOnboarding: () => void;
  updateProfile: (patch: Partial<Profile>) => void;
  /** Drop the current account's profile (NOT the Firebase session) — used on
   *  cross-user login so a previous account's profile can't show to a new
   *  user before the backend profile is fetched (e.g. while offline). */
  clearProfile: () => void;
  logout: () => void;
}

const newReferralCode = () =>
  'SPOT-' + Math.random().toString(36).slice(2, 6).toUpperCase();

export const useProfileStore = create<ProfileState>()(
  persist(
    (set, get) => ({
      signedIn: false,
      onboarded: false,
      profile: null,
      draft: {},
      lastUid: null,
      pendingReferralCode: null,

      setSignedIn: (value) => set({ signedIn: value }),

      setLastUid: (uid) => set({ lastUid: uid }),

      setPendingReferralCode: (code) => set({ pendingReferralCode: code }),

      setProfile: (profile) => set({ profile, signedIn: true, onboarded: true }),

      startSignup: () => set({ signedIn: true, onboarded: false, draft: {} }),

      setDraft: (patch) => set((s) => ({ draft: { ...s.draft, ...patch } })),

      completeOnboarding: () => {
        const { draft, profile } = get();
        set({
          onboarded: true,
          draft: {},
          profile: {
            referralCode: profile?.referralCode ?? newReferralCode(),
            daysPerWeek: draft.daysPerWeek ?? 3,
            goal: draft.goal ?? 'get_fit',
            experienceLevel: draft.experienceLevel ?? 'beginner',
            name: draft.name,
            age: draft.age,
            gender: draft.gender,
            heightCm: draft.heightCm,
            weightKg: draft.weightKg,
          },
        });
      },

      updateProfile: (patch) => {
        pushProfilePatch(patch); // no-op offline/demo
        set((s) => ({
          profile: s.profile ? { ...s.profile, ...patch } : s.profile,
        }));
      },

      clearProfile: () =>
        set({ profile: null, onboarded: false, draft: {}, pendingReferralCode: null }),

      logout: () => {
        // End the Firebase session too; ignore errors (e.g. already signed out).
        signOut(auth).catch(() => {});
        set({
          signedIn: false,
          profile: null,
          onboarded: false,
          draft: {},
          pendingReferralCode: null,
        });
      },
    }),
    { name: 'spotter-profile', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
