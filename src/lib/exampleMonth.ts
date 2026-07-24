import type { Day, Habit } from "../db/types";
import type { PageRow } from "../components/page/types";

// Entirely fabricated data used only for onboarding, so a first-time user
// sees the destination — a filled monthly page — before being asked to
// enter anything themselves.

const HABITS: Habit[] = [
  { id: "ex-run", label: "Morning run", shortLabel: "RUN", order: 0, active: true, createdAt: "2026-03-01" },
  { id: "ex-read", label: "Read", shortLabel: "READ", order: 1, active: true, createdAt: "2026-03-01" },
  { id: "ex-med", label: "Meditate", shortLabel: "MED", order: 2, active: true, createdAt: "2026-03-01" },
];

const PROUD_LINES: Record<number, string> = {
  1: "Finally sent the email I'd been avoiding",
  2: "Cooked dinner instead of ordering in",
  3: "Ran 5k without stopping",
  5: "Told my sister I was proud of her",
  6: "Fixed the bug that's been bugging me",
  7: "Went to bed before midnight",
  9: "Called mom back",
  10: "Said no to something I didn't want to do",
  11: "Read 40 pages",
  13: "Cleaned the whole kitchen",
  14: "Asked for help instead of struggling alone",
  16: "Finished the run in the rain",
  17: "Meditated for the first time in weeks",
  18: "Let go of an argument I didn't need to win",
  20: "Booked the trip I kept putting off",
  21: "Wrote for 20 minutes with no plan",
  23: "Took the stairs, all of them",
  24: "Said something kind to a stranger",
  26: "Finished the book",
  27: "Went for a walk instead of doomscrolling",
  28: "Made the bed, small win",
  30: "Sat with the discomfort instead of fixing it",
};

const NOT_PROUD_LINES: Record<number, string> = {
  4: "Snapped at a coworker over nothing",
  8: "Skipped the run and felt it all day",
  12: "Doomscrolled for two hours",
  15: "Skipped the run again",
  19: "Ate my feelings instead of naming them",
  22: "Skipped the run, made excuses",
  25: "Avoided a conversation I needed to have",
  29: "Skipped the run, blamed the weather",
};

const RUN_DONE = new Set([1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 17, 20, 21, 23, 26, 27, 30]);
const READ_DONE = new Set([1, 3, 5, 6, 9, 11, 13, 14, 16, 17, 18, 20, 21, 23, 24, 26, 27, 28, 30]);
const MED_DONE = new Set([2, 5, 7, 9, 11, 13, 16, 17, 20, 23, 26, 27, 30]);

export function buildExampleMonth(): {
  title: string;
  year: number;
  month: number;
  rows: PageRow[];
  habits: Habit[];
  observations: string[];
} {
  const rows: PageRow[] = Array.from({ length: 31 }, (_, i) => {
    const dayNum = i + 1;
    const date = `2026-03-${String(dayNum).padStart(2, "0")}`;
    const day: Day = {
      date,
      habits: {
        "ex-run": RUN_DONE.has(dayNum),
        "ex-read": READ_DONE.has(dayNum),
        "ex-med": MED_DONE.has(dayNum),
      },
      metric: null,
      proud: PROUD_LINES[dayNum] ?? "",
      mattered: "",
      notProud: NOT_PROUD_LINES[dayNum] ?? null,
      updatedAt: date,
    };
    return { lineNumber: dayNum, date, day };
  });

  return {
    title: "March 2026",
    year: 2026,
    month: 3,
    rows,
    habits: HABITS,
    observations: [
      "Of the 13 days you skipped Morning run, you logged something you weren't proud of on 8.",
    ],
  };
}
