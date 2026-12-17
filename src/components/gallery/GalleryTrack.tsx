"use client";

import { lazy, Suspense } from "react";
import { Container } from "@/components/ui/Container";
import { MEDIA, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import type { GalleryEntry } from "./aspect";
import { GalleryCard } from "./GalleryCard";

// Its own chunk: phones, tablets and reduced-motion visitors never download GSAP.
const PinnedTrack = lazy(() =>
  import("./PinnedTrack").then((module) => ({ default: module.PinnedTrack })),
);

// The 3-up row is a third of the content width.
const ROW_SIZES = "(min-width: 1616px) 464px, 30vw";

/**
 * Home gallery, ≥ 1024 px. With motion allowed: the pinned horizontal track. Without
 * motion, before hydration (useMediaQuery is false on the server) and while the track's
 * code loads: a static 3-up row.
 */
export function GalleryTrack({ items }: { items: GalleryEntry[] }) {
  const desktop = useMediaQuery(MEDIA.desktop);
  const reducedMotion = usePrefersReducedMotion();

  const row = (
    <Container>
      <ul className="grid grid-cols-3 items-start gap-6">
        {items.map((item) => (
          <li key={item.id}>
            <GalleryCard item={item} aspect="portrait" sizes={ROW_SIZES} />
          </li>
        ))}
      </ul>
    </Container>
  );

  if (!desktop || reducedMotion) return row;
  return (
    <Suspense fallback={row}>
      <PinnedTrack items={items} />
    </Suspense>
  );
}
