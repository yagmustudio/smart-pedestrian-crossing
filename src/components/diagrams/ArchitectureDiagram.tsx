"use client";

import { m, useInView } from "motion/react";
import { useRef, useSyncExternalStore, type ReactNode } from "react";
import { EASE } from "@/components/motion/easing";
import { architecture } from "@/content/system";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import { cn } from "@/lib/cn";

const DRAW_S = 1.1;
const PULSE_S = 1.2;
const STROKE = 1.5;

const { lanes, parts, pins } = architecture;

const subscribeNothing = () => () => {};

/** False during server rendering and hydration, true afterwards. */
function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
}

type Motion = {
  /** Draw-on animation allowed (hydrated, no reduced-motion preference). */
  animate: boolean;
  /** The diagram has entered the viewport. */
  play: boolean;
};

/**
 * A connection line. Static markup on the server, without JavaScript and with
 * reduced motion; otherwise it draws on once when the diagram enters view.
 */
function Wire({ d, animate, play }: { d: string } & Motion) {
  const shared = {
    d,
    fill: "none",
    strokeWidth: STROKE,
    className: "stroke-paint",
  };
  if (!animate) return <path {...shared} />;
  return (
    <m.path
      {...shared}
      initial={{ pathLength: 0 }}
      animate={play ? { pathLength: 1 } : undefined}
      transition={{ duration: DRAW_S, ease: EASE.arrive }}
    />
  );
}

/** One pulse along the signal wire, after the lines have drawn. Never loops. */
function Pulse({
  cx,
  cy,
  to,
  animate,
  play,
}: { cx: number; cy: number; to: { x: number } | { y: number } } & Motion) {
  if (!animate || !play) return null;
  return (
    <m.circle
      cx={cx}
      cy={cy}
      r={6}
      className="fill-paint"
      initial={{ opacity: 0, x: 0, y: 0 }}
      animate={{ opacity: [0, 1, 1, 0], ...to }}
      transition={{
        delay: DRAW_S,
        duration: PULSE_S,
        ease: EASE.switch,
        times: [0, 0.15, 0.85, 1],
      }}
    />
  );
}

function Box({
  x,
  y,
  width,
  height,
  board = false,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  board?: boolean;
}) {
  return (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={2}
      strokeWidth={STROKE}
      className={cn(
        "fill-asphalt-deep",
        board ? "stroke-paint" : "stroke-paint-worn",
      )}
    />
  );
}

type TextProps = {
  x: number;
  y: number;
  size: number;
  anchor?: "start" | "middle" | "end";
  center?: boolean;
  className?: string;
  children: ReactNode;
};

function Text({
  x,
  y,
  size,
  anchor = "start",
  center = false,
  className,
  children,
}: TextProps) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      textAnchor={anchor}
      dominantBaseline={center ? "central" : undefined}
      className={className}
    >
      {children}
    </text>
  );
}

const TITLE = "font-sans font-bold fill-paint";
const SUBTITLE = "font-sans fill-paint-worn";
const LABEL = "font-sans fill-paint";
const PIN = "font-mono fill-paint-worn";

function LaneDivider({
  x1,
  y1,
  x2,
  y2,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      strokeWidth={1}
      strokeDasharray="16 12"
      style={{ stroke: "var(--lane-color)" }}
    />
  );
}

/** Desktop drawing (≥ 1024 px): three lanes side by side. */
function HorizontalDrawing({
  animate,
  play,
  className,
}: Motion & { className?: string }) {
  const motion = { animate, play };
  return (
    <svg
      viewBox="0 0 1280 420"
      aria-hidden="true"
      focusable="false"
      className={cn("w-full", className)}
    >
      <LaneDivider x1={400} y1={20} x2={400} y2={410} />
      <LaneDivider x1={640} y1={20} x2={640} y2={410} />

      <Text x={40} y={48} size={22} className={TITLE}>
        {lanes.unitB.title}
      </Text>
      <Text x={40} y={76} size={16} className={SUBTITLE}>
        {lanes.unitB.subtitle}
      </Text>
      <Text x={420} y={48} size={22} className={TITLE}>
        {lanes.wire.title}
      </Text>
      <Text x={420} y={76} size={16} className={SUBTITLE}>
        {lanes.wire.subtitle}
      </Text>
      <Text x={680} y={48} size={22} className={TITLE}>
        {lanes.unitA.title}
      </Text>
      <Text x={680} y={76} size={16} className={SUBTITLE}>
        {lanes.unitA.subtitle}
      </Text>

      {/* Lines first, so boxes sit on top of their ends. */}
      <Wire d="M150 196V250" {...motion} />
      <Wire d="M340 292H700" {...motion} />
      <Wire d="M340 342H700" {...motion} />
      <Wire d="M795 196V250" {...motion} />
      <Wire d="M975 196V250" {...motion} />
      <Wire d="M1060 292H1100" {...motion} />
      <Wire d="M1060 342H1100" {...motion} />

      {/* Arduino B: the Gate B sensor on D2 (Trig) / D3 (Echo), arduino_B.txt:1–2. */}
      <Box x={40} y={140} width={220} height={56} />
      <Text x={150} y={168} size={18} anchor="middle" center className={LABEL}>
        {parts.gateBSensor}
      </Text>
      <Box x={40} y={250} width={300} height={150} board />
      <Text x={56} y={386} size={18} className={TITLE}>
        {lanes.unitB.title}
      </Text>
      <Text x={150} y={272} size={16} anchor="middle" center className={PIN}>
        {pins.gateB}
      </Text>
      <Text x={326} y={292} size={16} anchor="end" center className={PIN}>
        {pins.signalOut}
      </Text>
      <Text x={326} y={342} size={16} anchor="end" center className={PIN}>
        {pins.ground}
      </Text>

      {/* The wire. */}
      <Text x={520} y={274} size={18} anchor="middle" className={SUBTITLE}>
        {parts.signalLine}{" "}
        <tspan className="fill-paint font-mono" fontSize={16}>
          {pins.signalWire}
        </tspan>
      </Text>
      <Text x={520} y={372} size={18} anchor="middle" className={SUBTITLE}>
        {parts.groundLine}{" "}
        <tspan className="fill-paint font-mono" fontSize={16}>
          {pins.groundWire}
        </tspan>
      </Text>
      <Pulse cx={340} cy={292} to={{ x: 360 }} {...motion} />

      {/* Arduino A: inputs above, outputs to the right. */}
      <Text x={700} y={126} size={16} className={SUBTITLE}>
        {parts.inputs}
      </Text>
      <Box x={700} y={140} width={190} height={56} />
      <Text x={795} y={168} size={18} anchor="middle" center className={LABEL}>
        {parts.gateASensor}
      </Text>
      <Box x={910} y={140} width={130} height={56} />
      <Text x={975} y={168} size={18} anchor="middle" center className={LABEL}>
        {parts.button}
      </Text>

      <Box x={700} y={250} width={360} height={150} board />
      <Text x={716} y={386} size={18} className={TITLE}>
        {lanes.unitA.title}
      </Text>
      <Text x={795} y={272} size={16} anchor="middle" center className={PIN}>
        {pins.gateA}
      </Text>
      <Text x={975} y={272} size={16} anchor="middle" center className={PIN}>
        {pins.button}
      </Text>
      <Text x={714} y={292} size={16} center className={PIN}>
        {pins.signalIn}
      </Text>
      <Text x={714} y={342} size={16} center className={PIN}>
        {pins.ground}
      </Text>
      <Text x={1046} y={292} size={16} anchor="end" center className={PIN}>
        {pins.buzzer}
      </Text>
      <Text x={1046} y={342} size={16} anchor="end" center className={PIN}>
        {pins.leds}
      </Text>

      <Text x={1100} y={256} size={16} className={SUBTITLE}>
        {parts.outputs}
      </Text>
      <Box x={1100} y={268} width={160} height={48} />
      <Text x={1180} y={292} size={18} anchor="middle" center className={LABEL}>
        {parts.buzzer}
      </Text>
      <Box x={1100} y={318} width={160} height={48} />
      <Text x={1180} y={342} size={18} anchor="middle" center className={LABEL}>
        {parts.leds}
      </Text>
    </svg>
  );
}

/** Mobile and tablet drawing (< 1024 px): Arduino B, the wire, Arduino A, then its parts. */
function VerticalDrawing({
  animate,
  play,
  className,
}: Motion & { className?: string }) {
  const motion = { animate, play };
  const rows = [
    { y: 624, label: parts.gateASensor, pin: pins.gateA, trace: 50 },
    { y: 678, label: parts.button, pin: pins.button, trace: 38 },
    { y: 768, label: parts.buzzer, pin: pins.buzzer, trace: 26 },
    { y: 822, label: parts.leds, pin: pins.leds, trace: 14 },
  ];
  return (
    <svg
      viewBox="0 0 300 870"
      aria-hidden="true"
      focusable="false"
      className={cn("w-full", className)}
    >
      <LaneDivider x1={0} y1={272} x2={300} y2={272} />
      <LaneDivider x1={0} y1={420} x2={300} y2={420} />

      <Wire d="M100 110V150" {...motion} />
      <Wire d="M170 246V490" {...motion} />
      <Wire d="M260 246V490" {...motion} />
      {rows.map((row) => (
        <Wire
          key={row.label}
          d={`M${row.trace} 580V${row.y + 22}H64`}
          {...motion}
        />
      ))}

      <Text x={0} y={24} size={18} className={TITLE}>
        {lanes.unitB.title}
      </Text>
      <Text x={0} y={46} size={15} className={SUBTITLE}>
        {lanes.unitB.subtitle}
      </Text>
      <Box x={0} y={66} width={200} height={44} />
      <Text x={100} y={88} size={15} anchor="middle" center className={LABEL}>
        {parts.gateBSensor}
      </Text>
      <Box x={0} y={150} width={300} height={96} board />
      <Text x={14} y={232} size={15} className={TITLE}>
        {lanes.unitB.title}
      </Text>
      <Text x={100} y={172} size={13} anchor="middle" center className={PIN}>
        {pins.gateB}
      </Text>
      <Text x={170} y={228} size={13} anchor="middle" center className={PIN}>
        {pins.signalOut}
      </Text>
      <Text x={260} y={228} size={13} anchor="middle" center className={PIN}>
        {pins.ground}
      </Text>

      <Text x={0} y={302} size={18} className={TITLE}>
        {lanes.wire.title}
      </Text>
      <Text x={0} y={324} size={15} className={SUBTITLE}>
        {lanes.wire.subtitle}
      </Text>
      <Text x={160} y={370} size={15} anchor="end" className={SUBTITLE}>
        {parts.signalLine}
      </Text>
      <Text
        x={160}
        y={390}
        size={13}
        anchor="end"
        className="fill-paint font-mono"
      >
        {pins.signalWire}
      </Text>
      <Text x={180} y={370} size={15} className={SUBTITLE}>
        {parts.groundLine}
      </Text>
      <Text x={180} y={390} size={13} className="fill-paint font-mono">
        {pins.groundWire}
      </Text>
      <Pulse cx={170} cy={246} to={{ y: 244 }} {...motion} />

      <Text x={0} y={450} size={18} className={TITLE}>
        {lanes.unitA.title}
      </Text>
      <Text x={0} y={472} size={15} className={SUBTITLE}>
        {lanes.unitA.subtitle}
      </Text>
      <Box x={0} y={490} width={300} height={90} board />
      <Text x={14} y={516} size={15} className={TITLE}>
        {lanes.unitA.title}
      </Text>
      <Text x={170} y={510} size={13} anchor="middle" center className={PIN}>
        {pins.signalIn}
      </Text>
      <Text x={260} y={510} size={13} anchor="middle" center className={PIN}>
        {pins.ground}
      </Text>

      <Text x={64} y={612} size={15} className={SUBTITLE}>
        {parts.inputs}
      </Text>
      <Text x={64} y={756} size={15} className={SUBTITLE}>
        {parts.outputs}
      </Text>
      {rows.map((row) => (
        <g key={row.label}>
          <Box x={64} y={row.y} width={236} height={44} />
          <Text x={78} y={row.y + 22} size={15} center className={LABEL}>
            {row.label}
          </Text>
          <Text
            x={286}
            y={row.y + 22}
            size={13}
            anchor="end"
            center
            className={PIN}
          >
            {row.pin}
          </Text>
        </g>
      ))}
    </svg>
  );
}

/**
 * The two-board architecture as a native SVG. One accessible image carries the
 * summary; the desktop and mobile drawings inside it are separate artworks,
 * switched by CSS breakpoints. Lines draw on once, then one pulse runs D7 → D8.
 */
export function ArchitectureDiagram({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const play = useInView(ref, { once: true, amount: 0.35 });
  const hydrated = useHydrated();
  const reduced = usePrefersReducedMotion();
  const motion = { animate: hydrated && !reduced, play };

  return (
    <div
      ref={ref}
      role="img"
      aria-label={architecture.summary}
      className={className}
    >
      <HorizontalDrawing {...motion} className="hidden lg:block" />
      <VerticalDrawing
        {...motion}
        className="mx-auto max-w-[22rem] lg:hidden"
      />
    </div>
  );
}
