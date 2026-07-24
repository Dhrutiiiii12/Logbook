import { useMemo } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/db";
import { emptyDay } from "../db/queries";
import type { Day } from "../db/types";

export function useDay(date: string): Day {
  const day = useLiveQuery(() => db.days.get(date), [date]);
  // Memoized so the fallback empty day is a stable reference per `date`
  // rather than a freshly-timestamped object on every render (which would
  // otherwise retrigger effects keyed on `updatedAt`).
  return useMemo(() => day ?? emptyDay(date), [day, date]);
}

export function useDaysInRange(startISO: string, endISO: string): Day[] {
  const days = useLiveQuery(
    () => db.days.where("date").between(startISO, endISO, true, true).toArray(),
    [startISO, endISO]
  );
  return days ?? [];
}
