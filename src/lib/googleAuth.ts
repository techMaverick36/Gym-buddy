import Constants from 'expo-constants';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { useEffect, useRef, useState } from 'react';

import { friendlyAuthError } from './authErrors';
import { auth } from './firebase';

// Completes the pending auth session when the browser redirects back.
WebBrowser.maybeCompleteAuthSession();

/**
 * Google sign-in: expo-auth-session OAuth flow → Firebase credential.
 *
 * Activation checklist (no code changes needed once done):
 *  1. Firebase Console → Authentication → Sign-in method → enable Google.
 *  2. Google Cloud Console → Credentials → copy the Web client ID (created by
 *     step 1) and create iOS/Android OAuth clients for com.spotter.app.
 *  3. Paste the IDs into app.json → expo.extra.googleAuth.
 *  4. Run in a dev build (EAS) — Google OAuth does not work inside Expo Go.
 */
interface GoogleIds {
  webClientId?: string;
  iosClientId?: string;
  androidClientId?: string;
}

const raw = (Constants.expoConfig?.extra?.googleAuth ?? {}) as GoogleIds;
const ids: GoogleIds = {
  webClientId: raw.webClientId || undefined,
  iosClientId: raw.iosClientId || undefined,
  androidClientId: raw.androidClientId || undefined,
};

/** True once client IDs are present in app.json. */
export const googleConfigured = Boolean(
  ids.webClientId || ids.iosClientId || ids.androidClientId,
);

/** Expo Go can't complete Google's OAuth redirect — dev build required. */
const isExpoGo = Constants.executionEnvironment === 'storeClient';

/**
 * Why Google sign-in can't run right now (null = good to go). Screens show
 * this instead of prompting, so the user never hits a raw Google error page.
 */
export const googleUnavailableReason: string | null = !googleConfigured
  ? 'Google sign-in needs one-time setup: enable the Google provider in ' +
    'Firebase Console and add the OAuth client IDs to app.json. ' +
    'Email sign-in works fully today.'
  : isExpoGo
    ? 'Google sign-in needs the development build — Expo Go cannot handle ' +
      "Google's secure redirect. Email sign-in works fully today."
    : null;

interface GoogleSignInHook {
  /** Opens the Google consent screen. */
  promptGoogle: () => void;
  googleReady: boolean;
  googleWorking: boolean;
}

/**
 * Pre-configuration stub: the provider hook crashes at render if the
 * platform's client ID is missing, so until app.json carries the IDs we
 * don't mount it at all. The buttons are gated on `googleConfigured` and
 * show the setup message instead.
 */
function useGoogleSignInStub(): GoogleSignInHook {
  return { promptGoogle: () => {}, googleReady: false, googleWorking: false };
}

/**
 * Hook wiring the OAuth response to Firebase. `onSignedIn` fires after the
 * Firebase session exists — caller decides routing (backend profile fetch).
 */
function useGoogleSignInReal(
  onSignedIn: () => void,
  onError: (message: string) => void,
): GoogleSignInHook {
  // expo-auth-session asserts the CURRENT platform's client ID at render —
  // placeholder any missing slot so a partial config can't crash the screen.
  const placeholder = 'unconfigured.apps.googleusercontent.com';
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    webClientId: ids.webClientId ?? placeholder,
    iosClientId: ids.iosClientId ?? placeholder,
    androidClientId: ids.androidClientId ?? placeholder,
  });
  const [working, setWorking] = useState(false);
  const handled = useRef<unknown>(null);

  useEffect(() => {
    if (!response || handled.current === response) return;
    handled.current = response;

    if (response.type === 'error') {
      onError('Google sign-in was interrupted — try again.');
      return;
    }
    if (response.type !== 'success') return; // dismissed/cancelled

    const idToken = (response.params as { id_token?: string }).id_token;
    if (!idToken) {
      onError('Google did not return a credential — try again.');
      return;
    }
    setWorking(true);
    signInWithCredential(auth, GoogleAuthProvider.credential(idToken))
      .then(() => onSignedIn())
      .catch((e) => onError(friendlyAuthError(e)))
      .finally(() => setWorking(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [response]);

  return {
    promptGoogle: () => {
      promptAsync();
    },
    googleReady: !!request,
    googleWorking: working,
  };
}

/**
 * `googleConfigured` is a module-level constant, so this branch is stable
 * for the app's lifetime — both sides obey the rules of hooks.
 */
export const useGoogleSignIn: (
  onSignedIn: () => void,
  onError: (message: string) => void,
) => GoogleSignInHook = googleConfigured ? useGoogleSignInReal : useGoogleSignInStub;
