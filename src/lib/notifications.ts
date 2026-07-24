const REMINDER_BODY = "What are you most proud of today?";

export async function requestNotificationPermission(): Promise<boolean> {
  if (!("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  const result = await Notification.requestPermission();
  return result === "granted";
}

function msUntil(time: string): number {
  const [h, m] = time.split(":").map(Number);
  const now = new Date();
  const target = new Date();
  target.setHours(h, m, 0, 0);
  if (target <= now) target.setDate(target.getDate() + 1);
  return target.getTime() - now.getTime();
}

async function fireReminder(): Promise<void> {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  const registration = await navigator.serviceWorker?.getRegistration();
  if (registration) {
    registration.showNotification("Logbook", {
      body: REMINDER_BODY,
      icon: "/icon-192.png",
      tag: "logbook-nightly-reminder",
    });
  } else {
    new Notification("Logbook", { body: REMINDER_BODY });
  }
}

let reminderTimeoutId: ReturnType<typeof setTimeout> | undefined;

/**
 * Best-effort nightly reminder: schedules a timeout for the next occurrence
 * of `time` and reschedules itself after firing. Only fires while the app
 * (or an installed PWA's background page) stays alive — there is no
 * backend to push a wake-up, which is a deliberate tradeoff of staying
 * fully local-first and offline.
 */
export function scheduleReminder(time: string, enabled: boolean): void {
  clearTimeout(reminderTimeoutId);
  if (!enabled) return;

  const delay = msUntil(time);
  reminderTimeoutId = setTimeout(async () => {
    await fireReminder();
    scheduleReminder(time, enabled);
  }, delay);
}

export function stopReminder(): void {
  clearTimeout(reminderTimeoutId);
}
