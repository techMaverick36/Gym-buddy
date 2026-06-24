/**
 * Turn a Firebase Auth error into a friendly, on-brand message — the Gym Buddy
 * voice, never a raw `auth/...` code.
 */
export function friendlyAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-email':
      return "That email doesn't look right, munange — check it and try again.";
    case 'auth/missing-password':
      return 'Enter your password to continue.';
    case 'auth/user-not-found':
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
      return "Email or password isn't matching. Try again, or reset your password.";
    case 'auth/email-already-in-use':
      return 'That email already has an account — log in instead, munange.';
    case 'auth/weak-password':
      return 'Password is too light — give me at least 6 characters.';
    case 'auth/too-many-requests':
      return 'Too many tries, boss. Take a breather and try again shortly.';
    case 'auth/network-request-failed':
      return 'No connection — check your internet and try again.';
    default:
      return 'Something went wrong on our side. Try again in a moment.';
  }
}
