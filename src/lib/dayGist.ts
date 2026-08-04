import type { Day } from "../db/types";

const MAX_GIST_LENGTH = 100;

/**
 * The single line printed on a day's journal row: proud/mattered/not-proud
 * combined into one gist, not just the "proud" answer alone.
 */
export function buildDayGist(day: Day | undefined): string {
  if (!day) return "";
  const parts = [day.proud.trim(), day.mattered.trim(), day.notProud?.trim()].filter(
    (p): p is string => !!p
  );
  const joined = parts.join(" · ");
  if (joined.length <= MAX_GIST_LENGTH) return joined;
  return joined.slice(0, MAX_GIST_LENGTH - 1).trimEnd() + "…";
}
