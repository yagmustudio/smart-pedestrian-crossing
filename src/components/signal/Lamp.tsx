import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type LampColor = "stop" | "amber" | "walk";

/** Emissive colours, referenced only by lamps, LED dots and signal-state diagrams. */
export const LIGHT: Record<LampColor, string> = {
  stop: "var(--color-light-stop)",
  amber: "var(--color-light-amber)",
  walk: "var(--color-light-walk)",
};

type LampProps = {
  color: LampColor;
  lit: boolean;
  /** Round lens (vehicle) or rounded-square lens holding a pictogram (pedestrian). */
  shape?: "round" | "square";
  /** Pictogram drawn on the lens; it lights up instead of the whole face. */
  children?: ReactNode;
  className?: string;
};

/**
 * One lamp. Lit: emissive colour through an LED-dot mask with a static glow.
 * Unlit: lens-off with a faint dot texture. Switches instantly; the glow
 * blooms in over 80 ms at most (none with reduced motion).
 * Size comes from the `--lamp` custom property set by the parent head.
 */
export function Lamp({
  color,
  lit,
  shape = "round",
  children,
  className,
}: LampProps) {
  const radius = shape === "round" ? "rounded-full" : "rounded-box";
  const light = LIGHT[color];

  return (
    <span
      className={cn("relative block size-[var(--lamp)] shrink-0", className)}
      data-lit={lit || undefined}
    >
      {/* Static glow behind the lens. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[45%] rounded-full opacity-0 transition-opacity duration-[80ms] ease-linear data-[lit=true]:opacity-60"
        data-lit={lit}
        style={{
          background: `radial-gradient(circle, color-mix(in srgb, ${light} 55%, transparent) 0%, transparent 62%)`,
        }}
      />
      {/* Visor shadow over the top of the lens. */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0 bg-lens-off shadow-[inset_0_6px_8px_-4px_rgb(0_0_0/0.7)]",
          radius,
        )}
      />
      {children ? (
        <span
          aria-hidden="true"
          className="absolute inset-[9%] flex items-center justify-center led-dots"
          // Opaque colour + element opacity: overlapping strokes composite once, no darker joints.
          style={
            lit
              ? { color: light }
              : { color: "var(--color-paint)", opacity: 0.09 }
          }
        >
          {children}
        </span>
      ) : (
        <span
          aria-hidden="true"
          className={cn("absolute inset-[6%] led-dots", radius)}
          style={{
            background: lit
              ? light
              : "color-mix(in srgb, var(--color-paint) 7%, transparent)",
          }}
        />
      )}
    </span>
  );
}
