"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { soundCopy } from "@/content/signal";
import { createTone, unlockAudio, type Tone } from "@/lib/signal/audio";
import type { SignalOutputs } from "@/lib/signal/engine";
import { cn } from "@/lib/cn";

/**
 * Sound preference, in memory only and off by default. The AudioContext is
 * created on the first "Sound on" click, inside that user gesture.
 */
export function useSoundToggle() {
  const [enabled, setEnabled] = useState(false);
  const toggle = () => {
    if (!enabled && !unlockAudio()) return;
    setEnabled(!enabled);
  };
  return { enabled, toggle };
}

/**
 * Sounds the buzzer exactly when told it is on (`buzzerOn`), at the pattern's
 * frequency. The Signal Lab passes the engine's outputs, so beep length and
 * rhythm follow the firmware's setBuzzerCue(); the hero's concept demo passes
 * the same pattern. Silent on phase exit, off-screen, hidden tab or sound off.
 */
export function useBuzzer(
  outputs: Pick<SignalOutputs, "buzzer" | "buzzerOn">,
  enabled: boolean,
  active: boolean,
) {
  const toneRef = useRef<Tone | null>(null);
  const hz =
    enabled && active && outputs.buzzerOn ? (outputs.buzzer?.hz ?? null) : null;

  useEffect(() => {
    toneRef.current ??= createTone();
    const tone = toneRef.current;
    if (hz === null) {
      tone.stop();
      return;
    }
    tone.start(hz);
  }, [hz]);

  useEffect(() => () => toneRef.current?.stop(), []);
}

type SoundToggleProps = {
  enabled: boolean;
  onToggle: () => void;
  showLabel?: boolean;
  className?: string;
};

export function SoundToggle({
  enabled,
  onToggle,
  showLabel = false,
  className,
}: SoundToggleProps) {
  const Icon = enabled ? Volume2 : VolumeX;
  const state = enabled ? soundCopy.on : soundCopy.off;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={enabled}
      aria-label={showLabel ? undefined : soundCopy.name}
      title={state}
      className={cn(
        "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-control border border-current/30 px-3 text-small font-semibold text-paint-worn transition-[border-color,color] duration-200 hover:border-current hover:text-paint",
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-4" />
      {showLabel ? <span>{soundCopy.name}</span> : null}
    </button>
  );
}
