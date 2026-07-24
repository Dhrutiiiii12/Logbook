import type { ReactNode } from "react";

type Props = {
  left: ReactNode;
  right: ReactNode;
  leftAspect: string;
  rightAspect: string;
  heightClassName?: string;
};

const DEFAULT_HEIGHT = "h-[900px]";

/**
 * The floating "open book" card that holds the two pages, with a spine
 * line between them. Sized to a fixed, comfortably-readable pixel height
 * rather than a viewport fraction — on shorter screens the page scrolls
 * to it instead of the book shrinking to fit.
 */
export function BookSpread({ left, right, leftAspect, rightAspect, heightClassName = DEFAULT_HEIGHT }: Props) {
  return (
    <div
      className={`mx-auto flex ${heightClassName} w-fit items-stretch justify-center rounded-2xl bg-paper p-3 shadow-[0_24px_60px_-16px_rgba(27,42,65,0.28)] ring-1 ring-ink/5 sm:p-5`}
    >
      <div className="h-full shrink-0 overflow-hidden rounded-lg" style={{ aspectRatio: leftAspect }}>
        {left}
      </div>

      <div className="mx-2 w-px shrink-0 self-stretch bg-ink/10 sm:mx-4" aria-hidden="true" />

      <div className="h-full shrink-0 overflow-hidden rounded-lg" style={{ aspectRatio: rightAspect }}>
        {right}
      </div>
    </div>
  );
}
