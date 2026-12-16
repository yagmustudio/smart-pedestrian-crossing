"use client";

import { useEffect, useRef, useState } from "react";
import { galleryCopy } from "@/content/prototype";
import type { GalleryEntry } from "./aspect";
import { GalleryCard } from "./GalleryCard";

const SIZES = "(min-width: 640px) 44vw, 78vw";

type GalleryCarouselProps = { items: GalleryEntry[]; label: string };

/**
 * Below 1024 px: a native swipe carousel. CSS scroll-snap, the next card peeking in, and a
 * visible "1 of 6" counter that follows the scroll without being announced on every swipe.
 * The overflow stays inside the scroller; Lenis leaves it alone (`data-lenis-prevent`).
 */
export function GalleryCarousel({ items, label }: GalleryCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    let frame = 0;

    function measure() {
      frame = 0;
      if (!scroller) return;
      const cards = scroller.querySelectorAll("li");
      const first = cards[0];
      const second = cards[1];
      if (!first) return;
      const pitch = second
        ? second.offsetLeft - first.offsetLeft
        : first.offsetWidth;
      const atEnd =
        scroller.scrollLeft >= scroller.scrollWidth - scroller.clientWidth - 1;
      const index = atEnd
        ? cards.length - 1
        : Math.round(scroller.scrollLeft / pitch);
      setCurrent(Math.min(Math.max(index, 0), cards.length - 1));
    }

    function onScroll() {
      if (!frame) frame = window.requestAnimationFrame(measure);
    }

    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div
        ref={scrollerRef}
        role="region"
        aria-label={label}
        tabIndex={0}
        data-lenis-prevent=""
        data-overflow-ok=""
        className="snap-x snap-mandatory scroll-px-(--page-margin) [scrollbar-width:none] overflow-x-auto overscroll-x-contain focus-visible:[outline-offset:-2px] [&::-webkit-scrollbar]:hidden"
      >
        <ul className="flex w-max gap-4 px-(--page-margin) sm:gap-6">
          {items.map((item) => (
            <li
              key={item.id}
              className="w-[calc((100vw-2*var(--page-margin))*0.82)] shrink-0 snap-start sm:w-[calc((100vw-2*var(--page-margin)-1.5rem)*0.46)]"
            >
              <GalleryCard item={item} aspect="portrait" sizes={SIZES} />
            </li>
          ))}
        </ul>
      </div>
      <p className="container-page text-small text-paint-worn tabular-nums">
        {galleryCopy.counter(current + 1, items.length)}
      </p>
    </div>
  );
}
