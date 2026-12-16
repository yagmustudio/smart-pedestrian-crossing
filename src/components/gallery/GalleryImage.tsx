import Image from "next/image";
import { cn } from "@/lib/cn";
import { ASPECT, aspectOf, type Aspect, type GalleryEntry } from "./aspect";
import { PlaceholderFrame } from "./PlaceholderFrame";

type GalleryImageProps = {
  item: GalleryEntry;
  /** `sizes` for the layout this frame sits in. */
  sizes: string;
  /** Overrides the item's own shape, e.g. portrait-only teaser cards. */
  aspect?: Aspect;
  /** Scale the picture to 1.03 while an ancestor `.group` is hovered. */
  zoomOnHover?: boolean;
  /** Only for an image above the fold. */
  preload?: boolean;
  onLoad?: () => void;
  className?: string;
};

const ZOOM =
  "transition-transform duration-600 ease-arrive group-hover:scale-[1.03]";

/**
 * The one way a gallery item is drawn: an aspect-ratio frame holding either the photo
 * (`next/image` fill, cover, focal point) or the designed placeholder when `src` is null.
 */
export function GalleryImage({
  item,
  sizes,
  aspect = aspectOf(item),
  zoomOnHover = false,
  preload = false,
  onLoad,
  className,
}: GalleryImageProps) {
  return (
    <span
      className={cn(
        "relative block w-full overflow-hidden rounded-control bg-lens-off",
        ASPECT[aspect].className,
        className,
      )}
    >
      {item.src ? (
        <Image
          src={item.src}
          alt={item.alt}
          fill
          sizes={sizes}
          preload={preload}
          placeholder={item.blurDataURL ? "blur" : "empty"}
          blurDataURL={item.blurDataURL}
          onLoad={onLoad}
          className={cn("object-cover", zoomOnHover && ZOOM)}
          style={item.focal ? { objectPosition: item.focal } : undefined}
        />
      ) : (
        <PlaceholderFrame
          id={item.id}
          caption={item.caption}
          className={cn("absolute inset-0", zoomOnHover && ZOOM)}
        />
      )}
    </span>
  );
}
