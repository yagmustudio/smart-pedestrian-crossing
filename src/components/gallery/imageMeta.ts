import type { GalleryItem } from "@/content/gallery";
import meta from "@/content/gallery.meta.json";
import type { GalleryEntry } from "./aspect";

/** Shape written by scripts/prepare-images.mjs, keyed by public src ("/images/project/01-front-view.jpg"). */
type ImageMeta = { width: number; height: number; blurDataURL: string };
type GalleryMeta = { images: Partial<Record<string, ImageMeta>> };

const recorded = meta as GalleryMeta;

/**
 * Adds the recorded blur placeholder to each item. Call it in Server Components so the
 * meta file never ships to the browser; items without a record simply get no blur.
 */
export function withImageMeta(items: readonly GalleryItem[]): GalleryEntry[] {
  return items.map((item) => {
    const blurDataURL = item.src
      ? recorded.images[item.src]?.blurDataURL
      : undefined;
    return blurDataURL ? { ...item, blurDataURL } : item;
  });
}
