import { useRef, useState, type ReactNode } from "react";

type Props = {
  left: ReactNode;
  right: ReactNode;
  leftAspect: string;
  rightAspect: string;
  leftLabel?: string;
  rightLabel?: string;
};

const SWIPE_THRESHOLD = 40;

/**
 * Single-page-at-a-time view for narrow screens: the two-page spread
 * doesn't fit side by side at a legible size on a phone, so this shows
 * one page filling the width with a tab toggle and swipe gesture to flip.
 */
export function BookFlip({ left, right, leftAspect, rightAspect, leftLabel = "Journal", rightLabel = "Habits" }: Props) {
  const [page, setPage] = useState<"left" | "right">("left");
  const touchStartX = useRef<number | null>(null);

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (delta < -SWIPE_THRESHOLD) setPage("right");
    else if (delta > SWIPE_THRESHOLD) setPage("left");
  }

  return (
    <div className="w-full">
      <div className="mb-4 flex justify-center gap-2">
        <button
          type="button"
          onClick={() => setPage("left")}
          aria-pressed={page === "left"}
          className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
            page === "left" ? "bg-ink text-paper" : "border border-ink/20 text-ink/60"
          }`}
        >
          {leftLabel}
        </button>
        <button
          type="button"
          onClick={() => setPage("right")}
          aria-pressed={page === "right"}
          className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
            page === "right" ? "bg-ink text-paper" : "border border-ink/20 text-ink/60"
          }`}
        >
          {rightLabel}
        </button>
      </div>

      <div
        className="mx-auto w-full max-w-sm overflow-hidden rounded-xl bg-paper shadow-[0_20px_45px_-14px_rgba(27,42,65,0.32)] ring-1 ring-ink/5"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="w-full" style={{ aspectRatio: page === "left" ? leftAspect : rightAspect }}>
          {page === "left" ? left : right}
        </div>
      </div>

      <p className="mt-3 text-center text-[11px] text-ink/35">Swipe or tap to flip the page</p>
    </div>
  );
}
