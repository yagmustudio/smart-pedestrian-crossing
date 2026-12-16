"use client";

import { pushButtonCopy } from "@/content/signal";
import { cn } from "@/lib/cn";
import { Lamp } from "./Lamp";

type PushButtonBoxProps = {
  pending: boolean;
  onPress: () => void;
  /** id of the status line that explains what the press did. */
  describedBy: string;
  className?: string;
};

/**
 * The push-button unit: a rectangular housing with a large round button, a
 * small amber "Wait" lamp that lights while a request is pending, and the
 * label. The whole housing is one real <button>, so it is a large target and
 * works with Enter and Space.
 */
export function PushButtonBox({
  pending,
  onPress,
  describedBy,
  className,
}: PushButtonBoxProps) {
  return (
    <button
      type="button"
      onClick={onPress}
      aria-describedby={describedBy}
      className={cn(
        "group flex min-h-16 items-center gap-4 rounded-box bg-asphalt-deep p-3 pr-5 text-left ring-1 ring-paint/12 transition-[box-shadow] duration-200 [--lamp:0.75rem] hover:ring-paint/30",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="grid size-[72px] shrink-0 place-items-center rounded-full bg-lens-off shadow-[inset_0_2px_0_rgb(255_255_255/0.06),0_2px_0_rgb(0_0_0/0.6)] sm:size-16"
      >
        <span className="size-[70%] rounded-full bg-paint-worn shadow-[inset_0_-3px_6px_rgb(0_0_0/0.35),inset_0_2px_2px_rgb(255_255_255/0.35)] transition-transform duration-100 ease-arrive group-active:scale-[0.96] group-active:shadow-[inset_0_3px_8px_rgb(0_0_0/0.55)]" />
      </span>
      <span className="flex flex-col gap-1.5">
        <span className="inline-flex items-center gap-2 text-small text-paint-worn">
          <Lamp color="amber" lit={pending} />
          {pushButtonCopy.waitLamp}
        </span>
        <span className="font-display text-h3 leading-none">
          {pushButtonCopy.label}
        </span>
      </span>
    </button>
  );
}
