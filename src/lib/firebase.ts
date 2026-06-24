import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  type Auth,
  getAuth,
  initializeAuth,
  // getReactNativePersistence ships only in firebase/auth's React Native build,
  // so it's absent from the default (browser) type defs — hence the ignore.
  // @ts-ignore
  getReactNativePersistence,
} from 'firebase/auth';

/**
 * Firebase client for project `spotter-development-4316a`.
 *
 * These are the PUBLIC web-app keys — safe to ship in the bundle (the same
 * apiKey the backend's token script uses). The Admin SDK service-account JSON
 * is a SERVER secret and must never live in this app.
 */
const firebaseConfig = {
  apiKey: 'AIzaSyB-EZdT9XixYOMj7SONqNgKrMw0f9Ak4IM',
  authDomain: 'spotter-development-4316a.firebaseapp.com',
  projectId: 'spotter-development-4316a',
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Persist the session in AsyncStorage so users stay signed in across restarts
// and we can mint a fresh ID token for the backend (Phase 2). The try/catch
// survives Fast Refresh re-running this module (initializeAuth throws if the
// app's auth is already initialized).
let firebaseAuth: Auth;
try {
  firebaseAuth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch {
  firebaseAuth = getAuth(app);
}

export const auth = firebaseAuth;
