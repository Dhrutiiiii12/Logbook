import { useEffect } from "react";
import { useSettings } from "./useSettings";
import { scheduleReminder, stopReminder } from "../lib/notifications";

export function useReminderScheduler(): void {
  const settings = useSettings();

  useEffect(() => {
    scheduleReminder(settings.reminderTime, settings.reminderEnabled);
    return () => stopReminder();
  }, [settings.reminderTime, settings.reminderEnabled]);
}
