import { useEffect, useState } from "react";
import { CharLimitInput } from "./CharLimitInput";
import { useDay } from "../hooks/useDay";
import { saveDay } from "../db/queries";
import { useDebouncedCallback } from "../lib/useDebouncedCallback";
import { relativeDateLabel } from "../lib/date";
import type { Day } from "../db/types";

type Props = {
  date: string;
  onClose: () => void;
  /** Fired only when the user taps OK (a deliberate "I'm done" signal), not on backdrop/X dismiss. */
  onDone?: () => void;
};

export function ReflectionSheet({ date, onClose, onDone }: Props) {
  const storedDay = useDay(date);
  const [draft, setDraft] = useState<Day>(storedDay);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setDraft(storedDay);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, storedDay.updatedAt]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const persist = useDebouncedCallback((next: Day) => {
    saveDay(next);
  }, 300);

  function update(patch: Partial<Day>) {
    const next = { ...draft, ...patch };
    setDraft(next);
    persist(next);
  }

  function handleClose() {
    setVisible(false);
    setTimeout(onClose, 220);
  }

  function handleOk() {
    onDone?.();
    handleClose();
  }

  return (
    <div className="fixed inset-0 z-40">
      <div
        className={`absolute inset-0 bg-ink/30 transition-opacity duration-[220ms] ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        onClick={handleClose}
      />
      <div
        className={`absolute inset-x-0 bottom-0 max-h-[75vh] overflow-y-auto rounded-t-2xl bg-paper px-5 pb-8 pt-3 shadow-2xl transition-transform duration-[220ms] ease-out ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-ink/15" />
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink">{relativeDateLabel(date)}</h2>
          <button type="button" onClick={handleClose} aria-label="Close" className="p-1 text-ink/50 hover:text-ink">
            ✕
          </button>
        </div>

        <div className="flex flex-col gap-5">
          <CharLimitInput
            id="sheet-proud"
            label="What are you most proud of today?"
            value={draft.proud}
            onChange={(v) => update({ proud: v })}
            autoFocus
          />
          <CharLimitInput
            id="sheet-mattered"
            label="What did you do that actually matters?"
            value={draft.mattered}
            onChange={(v) => update({ mattered: v })}
          />
          <div>
            <CharLimitInput
              id="sheet-notproud"
              label="What made today one you're not proud of?"
              value={draft.notProud ?? ""}
              onChange={(v) => update({ notProud: v })}
            />
            <button
              type="button"
              onClick={() => update({ notProud: null })}
              className="mt-2 text-sm text-ink/50 underline decoration-ink/20 underline-offset-4 hover:text-ink/80"
            >
              Nothing tonight
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOk}
          className="mt-6 w-full rounded-full bg-ink px-5 py-3 text-center text-sm font-medium text-paper"
        >
          OK
        </button>
      </div>
    </div>
  );
}
