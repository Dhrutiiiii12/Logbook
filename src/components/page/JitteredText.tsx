import { lineJitter } from "../../lib/jitter";
import { FONT_HAND, INK } from "../../lib/pageTheme";

type Props = {
  x: number;
  y: number;
  seedKey: string;
  fill?: string;
  fontSize?: number;
  fontFamily?: string;
  /** If the text would likely exceed this width, it's compressed to fit via textLength. */
  maxWidth?: number;
  children: string;
};

// Rough average glyph width for the handwritten face, as a multiple of font size.
const AVG_GLYPH_WIDTH_RATIO = 0.52;

/** Handwritten text with stable per-line baseline jitter (offset + rotation). */
export function JitteredText({
  x,
  y,
  seedKey,
  fill = INK,
  fontSize = 20,
  fontFamily = FONT_HAND,
  maxWidth,
  children,
}: Props) {
  const { dy, rotate } = lineJitter(seedKey);
  const estimatedWidth = children.length * fontSize * AVG_GLYPH_WIDTH_RATIO;
  const compress = maxWidth !== undefined && estimatedWidth > maxWidth;

  return (
    <text
      x={x}
      y={y + dy}
      transform={`rotate(${rotate} ${x} ${y})`}
      fill={fill}
      fontSize={fontSize}
      fontFamily={fontFamily}
      textLength={compress ? maxWidth : undefined}
      lengthAdjust={compress ? "spacingAndGlyphs" : undefined}
    >
      {children}
    </text>
  );
}
