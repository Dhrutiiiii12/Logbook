export type Habit = {
  id: string;
  label: string; // "Morning run"
  shortLabel: string; // "RUN" — max 10 chars, used as grid column header
  order: number;
  active: boolean;
  createdAt: string; // ISO date
};

export type Day = {
  date: string; // "2026-07-23", primary key
  habits: Record<string, boolean>; // habitId -> completed
  metric: number | null;
  proud: string; // max 80 chars
  mattered: string; // max 80 chars
  notProud: string | null; // max 80 chars, explicitly nullable
  updatedAt: string;
};

export type Settings = {
  id: "settings"; // singleton row
  reminderTime: string; // "23:00"
  reminderEnabled: boolean;
  onboardedAt: string | null; // ISO date, set once onboarding is dismissed
  day7MiniPageShown: boolean; // set once the day-7 mini-page has been offered
};

export const MAX_ACTIVE_HABITS = 8;
export const FIELD_MAX_LEN = 80;
export const BACKFILL_WINDOW_DAYS = 2;
