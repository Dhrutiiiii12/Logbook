import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/db";
import { hasAnyContent } from "../db/queries";
import { useSettings } from "./useSettings";
import type { PageRow } from "../components/page/types";

export function useDay7MiniPage(): { eligible: boolean; rows: PageRow[] } {
  const settings = useSettings();
  const loggedDays = useLiveQuery(async () => {
    const all = await db.days.orderBy("date").toArray();
    return all.filter(hasAnyContent);
  }, []);

  const days = loggedDays ?? [];
  const eligible = days.length >= 7 && !settings.day7MiniPageShown;
  const rows: PageRow[] = days.slice(0, 7).map((day, i) => ({ lineNumber: i + 1, date: day.date, day }));

  return { eligible, rows };
}
