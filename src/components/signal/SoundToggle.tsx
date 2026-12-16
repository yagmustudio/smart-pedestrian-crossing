"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";
import { soundCopy } from "@/content/signal";
import { beep, unlockAudio } from "@/lib/signal/audio";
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
 * Plays the buzzer pattern during the walk phase: one short beep per period,
 * mirroring the firmware's normal and urgent tones. Stops on phase exit,
 * off-screen, hidden tab or sound off.
 */
export function useBuzzer(
  buzzer: SignalOutputs["buzzer"],
  enabled: boolean,
  active: boolean,
) {
  const hz = buzzer?.hz ?? null;
  const periodMs = buzzer?.periodMs ?? null;

  useEffect(() => {
    if (!enabled || !active || hz === null || periodMs === null) return;
    beep(hz);
    const timer = window.setInterval(() => beep(hz), periodMs);
    return () => window.clearInterval(timer);
  }, [enabled, active, hz, periodMs]);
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
