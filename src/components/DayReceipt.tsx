import { useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { useDay } from "../hooks/useDay";
import { useActiveHabits } from "../hooks/useHabits";
import { getLoggedDaysCountThisMonth } from "../db/queries";
import { parseMonthFromISO } from "../lib/date";

type Props = {
  date: string;
  onClose: () => void;
};

const ZIGZAG =
  "M0,0 L8,10 L16,0 L24,10 L32,0 L40,10 L48,0 L56,10 L64,0 L72,10 L80,0 L88,10 L96,0 L104,10 L112,0 L120,10 L128,0 L136,10 L144,0 L152,10 L160,0 L168,10 L176,0 L184,10 L192,0 L200,10 L208,0 L216,10 L224,0 L232,10 L240,0 L248,10 L256,0 L264,10 L272,0 L280,10 L288,0 V16 H0 Z";

export function DayReceipt({ date, onClose }: Props) {
  const day = useDay(date);
  const habits = useActiveHabits();
  const { year, month } = parseMonthFromISO(date);
  const loggedCount = useLiveQuery(() => getLoggedDaysCountThisMonth(year, month), [year, month]);

  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  function handleClose() {
    setVisible(false);
    setTimeout(onClose, 200);
  }

  const now = new Date();
  const stamp = now
    .toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    })
    .toUpperCase();

  const doneHabits = habits.filter((h) => day.habits[h.id]);
  const skippedHabits = habits.filter((h) => !day.habits[h.id]);
  const wroteSomething = day.proud.trim() || day.mattered.trim() || (day.notProud?.trim() ?? "");

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/40 px-4 pb-10 pt-16 backdrop-blur-sm">
      <div
        className={`w-full max-w-[300px] origin-top transition-all duration-500 ease-out ${
          visible ? "translate-y-0 scale-y-100 opacity-100" : "-translate-y-6 scale-y-95 opacity-0"
        }`}
      >
        <div className="bg-paper px-6 pb-2 pt-7 font-mono text-ink shadow-[0_20px_45px_-10px_rgba(27,42,65,0.4)]">
          <p className="text-center text-base font-bold tracking-[0.2em]">LOGBOOK</p>
          <p className="mt-1 text-center text-[10px] tracking-widest text-ink/50">ENTRY RECEIPT</p>

          <p className="mt-4 text-center text-[11px] text-ink/60">{stamp}</p>

          <div className="my-3 border-t border-dashed border-ink/25" />

          {habits.length > 0 ? (
            <ul className="flex flex-col gap-1.5 text-[12px]">
              {doneHabits.map((h) => (
                <li key={h.id} className="flex items-baseline justify-between gap-2">
                  <span className="truncate">{h.label.toUpperCase()}</span>
                  <span className="shrink-0 flex-1 border-b border-dotted border-ink/25 translate-y-[-3px]" />
                  <span className="shrink-0 font-semibold">DONE</span>
                </li>
              ))}
              {skippedHabits.map((h) => (
                <li key={h.id} className="flex items-baseline justify-between gap-2 text-ink/35">
                  <span className="truncate">{h.label.toUpperCase()}</span>
                  <span className="shrink-0 flex-1 border-b border-dotted border-ink/15 translate-y-[-3px]" />
                  <span className="shrink-0">—</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-center text-[12px] text-ink/40">No habits tracked yet</p>
          )}

          <div className="my-3 border-t border-dashed border-ink/25" />

          {wroteSomething ? (
            <div className="flex flex-col gap-2 text-[12px]">
              {day.proud.trim() && (
                <p>
                  <span className="text-ink/50">PROUD OF —</span> {day.proud.trim()}
                </p>
              )}
              {day.mattered.trim() && (
                <p>
                  <span className="text-ink/50">MATTERED —</span> {day.mattered.trim()}
                </p>
              )}
            </div>
          ) : (
            <p className="text-[12px] text-ink/40">Habits only tonight — that counts too.</p>
          )}

          <div className="my-3 border-t border-dashed border-ink/25" />

          <div className="flex items-baseline justify-between text-[12px] font-semibold">
            <span>DAYS LOGGED — {now.toLocaleString("en-US", { month: "short" }).toUpperCase()}</span>
            <span>{loggedCount ?? "…"}</span>
          </div>

          <p className="mt-5 text-center text-[11px] tracking-wide text-ink/50">THANK YOU</p>
          <p className="text-center text-[10px] tracking-wide text-ink/40">SEE YOU TOMORROW</p>

          <div
            className="mt-4 h-3 w-full"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, var(--color-ink) 0px, var(--color-ink) 2px, transparent 2px, transparent 5px)",
              opacity: 0.6,
            }}
            aria-hidden="true"
          />
        </div>

        <svg viewBox="0 0 288 16" preserveAspectRatio="none" className="block h-3 w-full" aria-hidden="true">
          <path d={ZIGZAG} fill="var(--color-paper)" />
        </svg>
      </div>

      <button
        type="button"
        onClick={handleClose}
        aria-label="Close receipt"
        className="fixed right-5 top-5 rounded-full bg-ink/10 p-2 text-ink hover:bg-ink/20"
      >
        ✕
      </button>
    </div>
  );
}
