import type { GalleryItem } from "@/content/gallery";

export type Aspect = NonNullable<GalleryItem["aspect"]>;

/** A gallery item plus the blur placeholder recorded by `npm run images`, when there is one. */
export type GalleryEntry = GalleryItem & { blurDataURL?: string };

/** Frame shapes. Portrait 4:5 is the default; `ratio` is width / height. */
export const ASPECT: Record<Aspect, { className: string; ratio: number }> = {
  portrait: { className: "aspect-[4/5]", ratio: 4 / 5 },
  landscape: { className: "aspect-[3/2]", ratio: 3 / 2 },
  square: { className: "aspect-square", ratio: 1 },
};

export function aspectOf(item: GalleryItem): Aspect {
  return item.aspect ?? "portrait";
}
