// Literal values (not CSS custom properties) so the page SVG renders
// identically whether inline in the app or rasterized standalone on export.
export const INK = "#1B2A41";
export const INK_FAINT = "rgba(27, 42, 65, 0.12)";
export const INK_MID = "rgba(27, 42, 65, 0.45)";
export const ACCENT = "#C0392B";
export const PAPER = "#FAF7F0";
export const FONT_HAND = '"Shantell Sans", cursive';
export const FONT_MONO = '"JetBrains Mono", ui-monospace, "SF Mono", Menlo, monospace';

// Shared page height so left/right spread pages can be locked to the same
// rendered height while each keeps its own natural width/aspect ratio.
export const PAGE_HEIGHT = 1400;

// Shared y-coordinate where the day-row grid begins on both pages, so row 1
// lines up across the spread. Tall enough to give RightPage's rotated
// column headers room without climbing into the "Habits" title above them.
export const PAGE_HEADER_BOTTOM = 260;
