import type { Ref } from "react";
import { ImageReveal } from "@/components/motion/ImageReveal";
import { galleryCopy } from "@/content/prototype";
import { cn } from "@/lib/cn";
import type { Aspect, GalleryEntry } from "./aspect";
import { GalleryImage } from "./GalleryImage";

type GalleryCardProps = {
  item: GalleryEntry;
  sizes: string;
  aspect?: Aspect;
  /** Makes the picture a button that opens the lightbox. Without it the card is a plain figure. */
  onOpen?: () => void;
  buttonRef?: Ref<HTMLButtonElement>;
  onImageLoad?: () => void;
  className?: string;
};

/**
 * figure > (button >) image + figcaption. The caption is always visible; there are no numbers.
 * The reveal wraps the button so the button only holds phrasing content; its focus ring sits
 * inside the frame because the reveal clips everything outside it.
 */
export function GalleryCard({
  item,
  sizes,
  aspect,
  onOpen,
  buttonRef,
  onImageLoad,
  className,
}: GalleryCardProps) {
  const image = (
    <GalleryImage
      item={item}
      sizes={sizes}
      aspect={aspect}
      zoomOnHover={Boolean(onOpen)}
      onLoad={onImageLoad}
    />
  );

  return (
    <figure className={cn("flex flex-col gap-3", className)}>
      <ImageReveal className="rounded-control">
        {onOpen ? (
          <button
            ref={buttonRef}
            type="button"
            onClick={onOpen}
            aria-label={galleryCopy.open(item.caption)}
            aria-haspopup="dialog"
            className="group block w-full cursor-zoom-in rounded-control focus-visible:[outline-offset:-4px]"
          >
            {image}
          </button>
        ) : (
          image
        )}
      </ImageReveal>
      <figcaption className="text-small text-paint-worn">
        {item.caption}
      </figcaption>
    </figure>
  );
}
