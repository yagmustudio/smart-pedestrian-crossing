"use client";

import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import { useEffect, useRef } from "react";
import { Container } from "@/components/ui/Container";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { MEDIA, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import type { GalleryEntry } from "./aspect";
import { GalleryCard } from "./GalleryCard";

const PIN_QUERY =
  "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
const REFRESH_DELAY_MS = 150;
// Card width is min(54svh, 40vw); the 3-up fallback row is a third of the content width.
const TRACK_SIZES = "40vw";
const ROW_SIZES = "(min-width: 1616px) 464px, 30vw";

/**
 * Home gallery, ≥ 1024 px. With motion allowed: the cards sit on one full-bleed rail that a
 * pinned, scrubbed GSAP tween slides sideways while the page scrolls (no snapping). Without
 * motion, and before hydration (useMediaQuery is false on the server), a static 3-up row.
 */
export function GalleryTrack({ items }: { items: GalleryEntry[] }) {
  const desktop = useMediaQuery(MEDIA.desktop);
  const reducedMotion = usePrefersReducedMotion();
  if (desktop && !reducedMotion) return <PinnedTrack items={items} />;

  return (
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
}

function PinnedTrack({ items }: { items: GalleryEntry[] }) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLUListElement>(null);
  const refreshTimer = useRef<number | undefined>(undefined);
  const lenis = useLenis();

  // Lenis moves the page itself, so ScrollTrigger has to hear about every scroll.
  useEffect(() => {
    if (!lenis) return;
    lenis.on("scroll", ScrollTrigger.update);
    return () => lenis.off("scroll", ScrollTrigger.update);
  }, [lenis]);

  useEffect(() => () => window.clearTimeout(refreshTimer.current), []);

  useGSAP(
    () => {
      const panel = panelRef.current;
      const rail = railRef.current;
      if (!panel || !rail) return;
      const mm = gsap.matchMedia();
      mm.add(PIN_QUERY, () => {
        // How far the rail must travel so its last card ends at the right edge of the viewport.
        const distance = () =>
          Math.max(0, rail.scrollWidth - document.documentElement.clientWidth);
        gsap.to(rail, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: panel,
            pin: panel,
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
      });
      void document.fonts.ready.then(() => ScrollTrigger.refresh());
      return () => mm.revert();
    },
    { scope: scopeRef },
  );

  // Photos can finish loading after the pin was measured; batch the re-measure.
  function refreshSoon() {
    window.clearTimeout(refreshTimer.current);
    refreshTimer.current = window.setTimeout(
      () => ScrollTrigger.refresh(),
      REFRESH_DELAY_MS,
    );
  }

  return (
    <div ref={scopeRef}>
      <div
        ref={panelRef}
        className="flex h-svh items-center overflow-hidden pt-(--header-h)"
      >
        <ul
          ref={railRef}
          data-overflow-ok=""
          className="flex w-max items-start gap-[clamp(24px,3vw,48px)] pr-(--page-margin) pl-[max(var(--page-margin),calc((100vw-1440px)/2))]"
        >
          {items.map((item) => (
            <li key={item.id} className="w-[min(54svh,40vw)] shrink-0">
              <GalleryCard
                item={item}
                aspect="portrait"
                sizes={TRACK_SIZES}
                onImageLoad={refreshSoon}
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
