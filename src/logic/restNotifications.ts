import * as Notifications from 'expo-notifications';

/**
 * Rest-over alerts: a local notification scheduled when the rest countdown
 * starts, so the user gets pinged even with the phone in their pocket.
 * Everything is try/catch'd — Expo Go (notably Android) has limited
 * notification support, and the in-app countdown still works without it.
 */

export const REST_OVER_TITLE = 'Rest over — back to the iron';
export const REST_OVER_LINE = "Let's go, no time to waste. Olina amanyi ne sente 💪";

/** The follow-up nag if the first ping gets ignored. */
export const OVERSTAYED_TITLE = 'Still resting?';
export const OVERSTAYED_LINE = 'Owumudde nyoo nawe, mpozi oyagala guyiike 👀';
/** How long after rest ends before the coach nags again. */
export const OVERSTAYED_DELAY_SECONDS = 90;

let configured = false;

function configure() {
  if (configured) return;
  configured = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function ensureNotificationPermission(): Promise<boolean> {
  try {
    configure();
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    if (!current.canAskAgain) return false;
    const next = await Notifications.requestPermissionsAsync();
    return next.granted;
  } catch {
    return false; // Expo Go without notification support — countdown still works.
  }
}

async function scheduleIn(seconds: number, title: string, body: string): Promise<string | null> {
  try {
    configure();
    return await Notifications.scheduleNotificationAsync({
      content: { title, body, sound: true },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: Math.max(1, Math.round(seconds)),
      },
    });
  } catch {
    return null;
  }
}

/**
 * Schedule the rest-over ping plus the overstayed follow-up 90s later;
 * returns the ids for cancellation. Logging the next set cancels both.
 */
export async function scheduleRestNotifications(restSeconds: number): Promise<string[]> {
  const ids = await Promise.all([
    scheduleIn(restSeconds, REST_OVER_TITLE, REST_OVER_LINE),
    scheduleIn(restSeconds + OVERSTAYED_DELAY_SECONDS, OVERSTAYED_TITLE, OVERSTAYED_LINE),
  ]);
  return ids.filter((id): id is string => id !== null);
}

export async function cancelRestNotifications(ids: string[]) {
  for (const id of ids) {
    try {
      await Notifications.cancelScheduledNotificationAsync(id);
    } catch {
      // Already fired or unsupported — nothing to do.
    }
  }
}
