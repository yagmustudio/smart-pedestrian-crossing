import { cn } from "@/lib/cn";

/** 5 × 7 dot-matrix glyphs, one string per row, "1" = lit dot. */
const GLYPHS: Record<string, readonly string[]> = {
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
};

const COLS = 5;
const ROWS = 7;
const DIGIT_GAP = 1; // blank columns between the two digits
const WIDTH = COLS * 2 + DIGIT_GAP;

/**
 * Two-digit LED countdown drawn as an SVG dot matrix. `value` null leaves all
 * dots unlit. Digits switch instantly. Decorative: the status line carries the
 * meaning for assistive technology.
 */
export function LedDigits({
  value,
  className,
}: {
  value: number | null;
  className?: string;
}) {
  const text =
    value === null
      ? null
      : String(Math.min(99, Math.max(0, value))).padStart(2, "0");

  const dots: { x: number; y: number; lit: boolean }[] = [];
  for (let d = 0; d < 2; d += 1) {
    const glyph = text ? GLYPHS[text[d] ?? "0"] : undefined;
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        dots.push({
          x: d * (COLS + DIGIT_GAP) + col,
          y: row,
          lit: glyph?.[row]?.[col] === "1",
        });
      }
    }
  }

  return (
    <svg
      viewBox={`-0.5 -0.5 ${WIDTH} ${ROWS}`}
      aria-hidden="true"
      focusable="false"
      className={cn("block", className)}
    >
      <g fill="var(--color-light-walk)" fillOpacity={0.08}>
        {dots
          .filter((dot) => !dot.lit)
          .map((dot) => (
            <circle key={`${dot.x}-${dot.y}`} cx={dot.x} cy={dot.y} r={0.36} />
          ))}
      </g>
      <g
        fill="var(--color-light-walk)"
        style={{ filter: "drop-shadow(0 0 0.35px var(--color-light-walk))" }}
      >
        {dots
          .filter((dot) => dot.lit)
          .map((dot) => (
            <circle key={`${dot.x}-${dot.y}`} cx={dot.x} cy={dot.y} r={0.4} />
          ))}
      </g>
    </svg>
  );
}

/** LED countdown in its own small housing. */
export function LedCountdown({
  value,
  className,
}: {
  value: number | null;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-housing bg-asphalt-deep p-[calc(var(--lamp)*0.18)] ring-1 ring-paint/8",
        className,
      )}
    >
      <LedDigits value={value} className="w-[calc(var(--lamp)*1.5)]" />
    </div>
  );
}
