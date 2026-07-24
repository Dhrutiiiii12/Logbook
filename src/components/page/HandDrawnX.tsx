import { pickXVariant } from "../../lib/handDrawnX";
import { seededRange } from "../../lib/rng";
import { INK } from "../../lib/pageTheme";

type Props = {
  x: number;
  y: number;
  size: number;
  seedKey: string;
  color?: string;
  strokeWidth?: number;
};

/** A single hand-drawn X, stable per seedKey (typically date + habitId). */
export function HandDrawnX({ x, y, size, seedKey, color = INK, strokeWidth = 2.4 }: Props) {
  const variant = pickXVariant(seedKey);
  const rotate = seededRange(`${seedKey}:xrot`, -6, 6);
  const scale = seededRange(`${seedKey}:xscale`, 0.92, 1.05);

  return (
    <g
      transform={`translate(${x} ${y}) rotate(${rotate} ${size / 2} ${size / 2}) scale(${scale})`}
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      fill="none"
    >
      <path d={toPixelPath(variant.a, size)} />
      <path d={toPixelPath(variant.b, size)} />
    </g>
  );
}

// Scales a unit-box (0..1) path definition up to `size` pixels.
function toPixelPath(unitPath: string, size: number): string {
  return unitPath.replace(/(-?\d*\.?\d+)/g, (n) => String(Number(n) * size));
}
