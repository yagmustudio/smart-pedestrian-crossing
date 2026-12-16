import { Pictogram } from "@/components/ui/Pictogram";
import { headText } from "@/content/signal";
import { cn } from "@/lib/cn";
import { LIGHT, Lamp, type LampColor } from "./Lamp";

export type VehicleLight = "green" | "yellow" | "red";
export type PedestrianLight = "red" | "green";

const housing =
  "relative flex flex-col items-center rounded-housing bg-asphalt-deep shadow-[inset_0_1px_0_rgb(255_255_255/0.05),0_18px_40px_-18px_rgb(0_0_0/0.8)] ring-1 ring-paint/8";

/**
 * Vehicle head: red, amber, green from top to bottom, so position tells the
 * state as well as colour. Lamp size comes from `--lamp` (set via className).
 */
export function VehicleSignalHead({
  state,
  className,
}: {
  state: VehicleLight;
  className?: string;
}) {
  return (
    <div
      className={cn(
        housing,
        "gap-[calc(var(--lamp)*0.22)] p-[calc(var(--lamp)*0.2)]",
        className,
      )}
    >
      <Lamp color="stop" lit={state === "red"} />
      <Lamp color="amber" lit={state === "yellow"} />
      <Lamp color="walk" lit={state === "green"} />
      <span className="sr-only">{headText.vehicle[state]}</span>
    </div>
  );
}

/**
 * Pedestrian head: red standing figure on top, green walking figure below.
 * Shape and position carry the meaning too, never colour alone.
 */
export function PedestrianSignalHead({
  state,
  className,
}: {
  state: PedestrianLight;
  className?: string;
}) {
  return (
    <div
      className={cn(
        housing,
        "gap-[calc(var(--lamp)*0.16)] p-[calc(var(--lamp)*0.16)]",
        className,
      )}
    >
      <Lamp color="stop" lit={state === "red"} shape="square">
        <Pictogram figure="standing" className="h-full" />
      </Lamp>
      <Lamp color="walk" lit={state === "green"} shape="square">
        <Pictogram figure="walking" className="h-full" />
      </Lamp>
      <span className="sr-only">{headText.pedestrian[state]}</span>
    </div>
  );
}

/**
 * Soft reflection of the lit lamps on wet asphalt below a head. Static per
 * state; it switches with the lamps, it never animates on its own.
 */
export function WetReflection({
  colors,
  className,
}: {
  colors: LampColor[];
  className?: string;
}) {
  const layers = colors
    .map(
      (c, i) =>
        `radial-gradient(ellipse 40% 50% at ${50 + (i - (colors.length - 1) / 2) * 30}% 0%, color-mix(in srgb, ${LIGHT[c]} 30%, transparent), transparent 70%)`,
    )
    .join(", ");
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none block h-24 w-full opacity-80",
        className,
      )}
      style={{ background: layers || "none" }}
    />
  );
}

export const vehicleLampColor: Record<VehicleLight, LampColor> = {
  red: "stop",
  yellow: "amber",
  green: "walk",
};

export const pedestrianLampColor: Record<PedestrianLight, LampColor> = {
  red: "stop",
  green: "walk",
};

/** Small static glyph of both heads, for stacked phase blocks and legends. */
export function SignalStateGlyph({
  vehicle,
  pedestrian,
  className,
}: {
  vehicle: VehicleLight;
  pedestrian: PedestrianLight;
  className?: string;
}) {
  return (
    <div
      className={cn("flex items-start gap-1.5 [--lamp:0.875rem]", className)}
    >
      <VehicleSignalHead state={vehicle} />
      <PedestrianSignalHead state={pedestrian} />
    </div>
  );
}
