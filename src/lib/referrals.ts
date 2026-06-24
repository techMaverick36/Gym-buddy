import { useProfileStore } from '../stores/profile';
import { ApiError, NoSessionError, api } from './api';

/**
 * Referral sync with the backend.
 *  - fetchReferralStats: GET /referrals/stats for the "Refer a friend" screen.
 *  - redeemReferralCode / consumePendingReferral: apply a friend's code once
 *    the user is registered (the reward unlocks on their first workout).
 */

/** Shape shown on the referral screen (mapped from the backend's stats). */
export interface ReferralStats {
  invited: number; // friends who entered your code
  joined: number; // …who also completed their first workout (reward unlocked)
  rewardDays: number; // premium days earned from referrals
}

interface BackendStats {
  total: number;
  redeemed: number;
  premiumDaysEarned: number;
}

/** GET /referrals/stats for the signed-in user. Null when offline/demo. */
export async function fetchReferralStats(): Promise<ReferralStats | null> {
  try {
    const { stats } = await api<{ stats: BackendStats }>('/referrals/stats');
    return {
      invited: stats.total,
      joined: stats.redeemed,
      rewardDays: stats.premiumDaysEarned,
    };
  } catch {
    return null;
  }
}

export interface RedeemOutcome {
  ok: boolean;
  message: string;
  /** Server gave a definitive verdict (don't retry); false for network/5xx. */
  settled: boolean;
}

/** POST /referrals/redeem with a friend's code. Never throws. */
export async function redeemReferralCode(code: string): Promise<RedeemOutcome> {
  try {
    const res = await api<{ success: boolean; message: string }>('/referrals/redeem', {
      method: 'POST',
      body: { code: code.trim().toUpperCase() },
    });
    return { ok: true, message: res.message, settled: true };
  } catch (e) {
    if (e instanceof ApiError) {
      // 4xx = definitive (invalid / own / already used). 5xx = transient.
      return { ok: false, message: e.message, settled: e.statusCode < 500 };
    }
    if (e instanceof NoSessionError) {
      return { ok: false, message: 'Sign in to apply a referral code.', settled: false };
    }
    return { ok: false, message: 'Could not apply the code — check your connection.', settled: false };
  }
}

/**
 * Redeem a referral code captured during onboarding, once the user is
 * registered. Clears it on success or a definitive rejection; keeps it for a
 * later retry on a transient/network failure. Safe to call repeatedly.
 */
export async function consumePendingReferral(): Promise<void> {
  const { pendingReferralCode, setPendingReferralCode } = useProfileStore.getState();
  if (!pendingReferralCode) return;
  const outcome = await redeemReferralCode(pendingReferralCode);
  if (outcome.ok || outcome.settled) setPendingReferralCode(null);
}
