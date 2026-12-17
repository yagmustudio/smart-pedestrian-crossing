"use client";

import { m, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, useState } from "react";
import { galleryCopy } from "@/content/prototype";
import { cn } from "@/lib/cn";
import { MEDIA, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import type { GalleryEntry } from "./aspect";
import { GalleryCard } from "./GalleryCard";
import { Lightbox } from "./Lightbox";

const COLUMNS_DESKTOP = 3;
/** Column drift in px across the grid's pass through the viewport (desktop, motion allowed). */
const DRIFT_PX = [0, 56, 24] as const;

// Content width is min(100vw − 2 × margin, 1440 px); gutters are 24 px from 640 px up.
const SIZES =
  "(min-width: 1616px) 464px, (min-width: 1024px) 30vw, (min-width: 640px) 46vw, 100vw";
const SIZES_SINGLE =
  "(min-width: 1616px) 944px, (min-width: 1024px) 62vw, 100vw";

/** Project images, or the empty-state line when the manifest has no entries. */
export function GalleryGrid({ items }: { items: GalleryEntry[] }) {
  if (items.length === 0) {
    return (
      <p className="measure text-body-lg text-paint-worn">
        {galleryCopy.empty}
      </p>
    );
  }
  return <PopulatedGrid items={items} />;
}

/**
 * 1 column on phones, 2 from 640 px, 3 from 1024 px with the middle column dropped by 12svh
 * and each column drifting at its own speed. DOM order stays reading order, so Tab and the
 * lightbox follow the manifest. Cards open the lightbox; focus returns to the card that
 * opened it.
 */
function PopulatedGrid({ items }: { items: GalleryEntry[] }) {
  const gridRef = useRef<HTMLUListElement>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [openerIndex, setOpenerIndex] = useState<number | null>(null);

  const desktop = useMediaQuery(MEDIA.desktop);
  const reducedMotion = usePrefersReducedMotion();
  const drift = desktop && !reducedMotion;

  const { scrollYProgress } = useScroll({
    target: gridRef,
    offset: ["start end", "end start"],
  });
  const middleY = useTransform(
    scrollYProgress,
    [0, 1],
    [DRIFT_PX[1], -DRIFT_PX[1]],
  );
  const rightY = useTransform(
    scrollYProgress,
    [0, 1],
    [DRIFT_PX[2], -DRIFT_PX[2]],
  );
  const columnY: (MotionValue<number> | number)[] = [0, middleY, rightY];

  const single = items.length === 1;
  const hasMiddleColumn = items.length > 1;

  function open(index: number) {
    setOpenerIndex(index);
    setOpenIndex(index);
  }

  function close() {
    setOpenIndex(null);
    if (openerIndex !== null)
      buttonRefs.current[openerIndex]?.focus({ preventScroll: true });
  }

  return (
    <>
      <ul
        ref={gridRef}
        className={cn(
          "grid grid-cols-1 items-start gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-16",
          hasMiddleColumn && "lg:pb-[12svh]",
        )}
      >
        {items.map((item, index) => {
          const column = index % COLUMNS_DESKTOP;
          return (
            <li
              key={item.id}
              className={cn(
                single && "sm:col-span-2",
                column === 1 && "lg:translate-y-[12svh]",
              )}
            >
              <m.div style={{ y: drift ? columnY[column] : 0 }}>
                <GalleryCard
                  item={item}
                  sizes={single ? SIZES_SINGLE : SIZES}
                  onOpen={() => open(index)}
                  lead={index === 0}
                  buttonRef={(node) => {
                    buttonRefs.current[index] = node;
                  }}
                />
              </m.div>
            </li>
          );
        })}
      </ul>
      <Lightbox
        items={items}
        index={openIndex}
        onIndexChange={setOpenIndex}
        onClose={close}
      />
    </>
  );
}
