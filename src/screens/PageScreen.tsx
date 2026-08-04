import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { LeftPage, LEFT_PAGE_WIDTH } from "../components/page/LeftPage";
import { RightPage, rightPageWidth } from "../components/page/RightPage";
import { BookSpread } from "../components/page/BookSpread";
import { BookFlip } from "../components/page/BookFlip";
import type { PageRow } from "../components/page/types";
import { PAGE_HEIGHT } from "../lib/pageTheme";
import { ReflectionSheet } from "../components/ReflectionSheet";
import { DayReceipt } from "../components/DayReceipt";
import { useDaysInRange } from "../hooks/useDay";
import { useAllHabits } from "../hooks/useHabits";
import {
  addDays,
  addMonths,
  datesInMonth,
  isFutureMonth,
  monthLabel,
  parseMonthFromISO,
  todayISO,
} from "../lib/date";
import { emptyDay, hasAnyContent, saveDay } from "../db/queries";
import { BACKFILL_WINDOW_DAYS } from "../db/types";
import { computeObservations } from "../lib/observations";

export function PageScreen() {
  const today = todayISO();
  const { year, month: thisMonth } = parseMonthFromISO(today);
  const [{ year: viewYear, month: viewMonth }, setCursor] = useState({ year, month: thisMonth });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [receiptDate, setReceiptDate] = useState<string | null>(null);

  const dates = useMemo(() => datesInMonth(viewYear, viewMonth), [viewYear, viewMonth]);
  const start = dates[0];
  const end = dates[dates.length - 1];

  const days = useDaysInRange(start, end);
  const allHabits = useAllHabits();

  const editableDates = useMemo(() => {
    const set = new Set<string>();
    for (let i = 0; i <= BACKFILL_WINDOW_DAYS; i++) set.add(addDays(today, -i));
    return set;
  }, [today]);

  const habitsForMonth = useMemo(() => {
    return allHabits
      .filter((h) => h.active || days.some((d) => d.habits[h.id] !== undefined))
      .sort((a, b) => a.order - b.order);
  }, [allHabits, days]);

  const rows: PageRow[] = useMemo(
    () =>
      dates.map((date, i) => ({
        lineNumber: i + 1,
        date,
        day: days.find((d) => d.date === date),
      })),
    [dates, days]
  );

  const observations = useMemo(
    () => computeObservations(days, habitsForMonth).map((o) => o.text),
    [days, habitsForMonth]
  );

  const loggedCount = days.filter(hasAnyContent).length;

  async function handleToggleHabit(date: string, habitId: string) {
    const existing = days.find((d) => d.date === date) ?? emptyDay(date);
    await saveDay({ ...existing, habits: { ...existing.habits, [habitId]: !existing.habits[habitId] } });
  }

  function go(delta: number) {
    setCursor(({ year: y, month: m }) => addMonths(y, m, delta));
  }

  const next = addMonths(viewYear, viewMonth, 1);
  const nextDisabled = isFutureMonth(next.year, next.month);
  const title = monthLabel(viewYear, viewMonth);

  return (
    <div className="min-h-dvh w-full bg-paper">
      <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col items-center px-4 pb-28 pt-8">
        <h1 className="mb-4 text-lg font-semibold text-ink">Logbook</h1>

        <header className="mb-6 flex w-full max-w-sm items-center justify-between">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => go(-1)}
            className="rounded-md p-2 text-ink/60 hover:text-ink"
          >
            ←
          </button>
          <div className="text-center">
            <p className="text-base font-semibold text-ink">{title}</p>
            <p className="text-xs text-ink/40">{loggedCount} days logged</p>
          </div>
          <button
            type="button"
            aria-label="Next month"
            disabled={nextDisabled}
            onClick={() => go(1)}
            className="rounded-md p-2 text-ink/60 hover:text-ink disabled:opacity-20"
          >
            →
          </button>
        </header>

        {habitsForMonth.length === 0 && (
          <p className="mb-4 text-center text-sm text-ink/50">
            No habits yet.{" "}
            <Link to="/settings" className="text-ink underline decoration-ink/30 underline-offset-4">
              Add up to 8 in Settings
            </Link>{" "}
            to start crossing them off here.
          </p>
        )}

        <p className="mb-5 text-center text-xs text-ink/40">
          Tap a box on the right to cross off a habit. Tap a line on the left to write.
        </p>

        <div className="hidden w-full overflow-x-auto pb-8 md:block">
          <BookSpread
            leftAspect={`${LEFT_PAGE_WIDTH} / ${PAGE_HEIGHT}`}
            rightAspect={`${rightPageWidth(habitsForMonth.length)} / ${PAGE_HEIGHT}`}
            left={
              <LeftPage
                title={title}
                rows={rows}
                observations={observations}
                editableDates={editableDates}
                onSelectDate={setSelectedDate}
              />
            }
            right={
              <RightPage
                title={title}
                rows={rows}
                habits={habitsForMonth}
                editableDates={editableDates}
                onToggleHabit={handleToggleHabit}
              />
            }
          />
        </div>

        <div className="w-full pb-8 md:hidden">
          <BookFlip
            leftAspect={`${LEFT_PAGE_WIDTH} / ${PAGE_HEIGHT}`}
            rightAspect={`${rightPageWidth(habitsForMonth.length)} / ${PAGE_HEIGHT}`}
            left={
              <LeftPage
                title={title}
                rows={rows}
                observations={observations}
                editableDates={editableDates}
                onSelectDate={setSelectedDate}
              />
            }
            right={
              <RightPage
                title={title}
                rows={rows}
                habits={habitsForMonth}
                editableDates={editableDates}
                onToggleHabit={handleToggleHabit}
              />
            }
          />
        </div>
      </div>

      {selectedDate && (
        <ReflectionSheet
          date={selectedDate}
          onClose={() => setSelectedDate(null)}
          onDone={() => setReceiptDate(selectedDate)}
        />
      )}

      {receiptDate && <DayReceipt date={receiptDate} onClose={() => setReceiptDate(null)} />}
    </div>
  );
}
