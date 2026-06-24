/**
 * Public web base for shareable links (referral invites, streak shares).
 *
 * NOTE: this domain must be registered and serve a `/r/:code` deep link /
 * redirect before launch — `spotter.app` (the old value) does not exist.
 * Centralised here so the production domain is a one-line change.
 */
export const WEB_BASE_URL = 'https://gymbuddy.app';

/** Shareable referral URL for a code (falls back to the bare site). */
export const referralLink = (code?: string): string =>
  code ? `${WEB_BASE_URL}/r/${code}` : WEB_BASE_URL;
