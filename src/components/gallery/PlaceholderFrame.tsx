import { Pictogram } from "@/components/ui/Pictogram";
import { galleryCopy } from "@/content/prototype";
import { cn } from "@/lib/cn";

type PlaceholderFrameProps = {
  id: string;
  caption: string;
  /** "card" in grids and carousels, "large" in the lightbox. */
  size?: "card" | "large";
  className?: string;
};

/**
 * Stand-in for a photo that has not been added yet: a dark bay inside a dashed lane marking,
 * an unlit pedestrian figure and the caption. Spans only, so it is valid inside a <button>.
 * Hidden from assistive technology: the surrounding card or lightbox already names the image.
 */
export function PlaceholderFrame({
  id,
  caption,
  size = "card",
  className,
}: PlaceholderFrameProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "@container relative block h-full w-full bg-asphalt-deep",
        className,
      )}
    >
      <svg className="absolute inset-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] overflow-visible sm:inset-4 sm:h-[calc(100%-2rem)] sm:w-[calc(100%-2rem)]">
        <rect
          width="100%"
          height="100%"
          fill="none"
          stroke="var(--lane-color)"
          strokeWidth="1"
          strokeDasharray="16 12"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center">
        <Pictogram
          figure="standing"
          className="w-[18cqw] text-paint-worn opacity-40"
        />
      </span>
      <span
        className={cn(
          "absolute inset-x-6 bottom-6 block font-semibold text-paint-worn sm:inset-x-8 sm:bottom-8",
          size === "large" ? "text-body-lg" : "text-small",
        )}
      >
        {caption}
      </span>
      {process.env.NODE_ENV === "development" ? (
        <span className="absolute inset-x-6 top-6 block text-small text-paint-worn sm:inset-x-8 sm:top-8">
          {galleryCopy.devHint(id)}
        </span>
      ) : null}
    </span>
  );
}
