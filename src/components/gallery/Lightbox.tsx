"use client";

import { useLenis } from "lenis/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image, { getImageProps } from "next/image";
import {
  useEffect,
  useId,
  useRef,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { buttonClass } from "@/components/ui/Button";
import { galleryCopy } from "@/content/prototype";
import { cn } from "@/lib/cn";
import { ASPECT, aspectOf, type GalleryEntry } from "./aspect";
import { PlaceholderFrame } from "./PlaceholderFrame";

const SWIPE_THRESHOLD_PX = 40;
const SIZES = "100vw";

type LightboxProps = {
  items: GalleryEntry[];
  /** Index of the open item, or null when closed. */
  index: number | null;
  onIndexChange: (index: number) => void;
  /** Called after the dialog has closed (Esc, Close button). */
  onClose: () => void;
};

/** Warms the browser cache with the same srcset/sizes the lightbox <img> will request. */
function preloadImage(item: GalleryEntry | undefined) {
  if (!item?.src) return;
  const { props } = getImageProps({
    src: item.src,
    alt: "",
    fill: true,
    sizes: SIZES,
  });
  const img = new window.Image();
  if (props.sizes) img.sizes = props.sizes;
  if (props.srcSet) img.srcset = props.srcSet;
  img.src = props.src;
}

/**
 * Full-screen image viewer on a native modal <dialog>: Esc closes, focus is trapped by the
 * browser, ← / → and horizontal swipes step through the items. Lenis pauses while it is open.
 */
export function Lightbox({
  items,
  index,
  onIndexChange,
  onClose,
}: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const titleId = useId();
  const lenis = useLenis();

  const total = items.length;
  const item = index === null ? undefined : items[index];
  const open = item !== undefined;

  // Open and close the native modal from `index`; closing on unmount also covers browser Back.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, [open]);

  useEffect(() => {
    if (!open || !lenis) return;
    lenis.stop();
    return () => lenis.start();
  }, [open, lenis]);

  useEffect(() => {
    if (index === null || total < 2) return;
    preloadImage(items[(index + 1) % total]);
    preloadImage(items[(index - 1 + total) % total]);
  }, [index, items, total]);

  function step(delta: number) {
    if (index === null || total < 2) return;
    onIndexChange((index + delta + total) % total);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    }
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary) return;
    swipeStart.current = { x: event.clientX, y: event.clientY };
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start || !event.isPrimary) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy))
      step(dx < 0 ? 1 : -1);
  }

  const ratio = item ? ASPECT[aspectOf(item)].ratio : 1;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      data-lenis-prevent=""
      onClose={onClose}
      onKeyDown={handleKeyDown}
      className="fixed inset-0 m-0 h-dvh w-full overscroll-contain bg-asphalt-deep p-0 text-paint transition-opacity duration-300 ease-arrive starting:opacity-0"
    >
      {item && index !== null ? (
        <div className="flex h-full flex-col">
          <div className="container-page flex items-center justify-between gap-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3">
            <p className="text-small text-paint-worn tabular-nums">
              {total > 1 ? galleryCopy.counter(index + 1, total) : null}
            </p>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className={cn(buttonClass, "px-4")}
            >
              <X aria-hidden="true" className="size-5" />
              {galleryCopy.close}
            </button>
          </div>

          <div
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={() => {
              swipeStart.current = null;
            }}
            className="[container-type:size] relative flex min-h-0 flex-1 [touch-action:pan-y_pinch-zoom] items-center justify-center select-none sm:mx-[var(--page-margin)]"
          >
            {item.src ? (
              <Image
                key={item.id}
                src={item.src}
                alt={item.alt}
                fill
                sizes={SIZES}
                placeholder={item.blurDataURL ? "blur" : "empty"}
                blurDataURL={item.blurDataURL}
                draggable={false}
                className="object-contain"
              />
            ) : (
              <span
                className="block overflow-hidden rounded-control"
                style={{
                  width: `min(100cqw, ${ratio} * 100cqh)`,
                  aspectRatio: ratio,
                }}
              >
                <PlaceholderFrame
                  id={item.id}
                  caption={item.caption}
                  size="large"
                />
              </span>
            )}
          </div>

          <div className="container-page flex flex-col gap-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-end sm:justify-between sm:gap-8">
            <div className="min-w-0">
              <h2
                id={titleId}
                aria-live="polite"
                className="font-display text-h3"
              >
                {item.caption}
              </h2>
              {item.description ? (
                <p className="mt-2 measure text-paint-worn">
                  {item.description}
                </p>
              ) : null}
            </div>
            {total > 1 ? (
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label={galleryCopy.previous}
                  className={cn(buttonClass, "size-11")}
                >
                  <ChevronLeft aria-hidden="true" className="size-6 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label={galleryCopy.next}
                  className={cn(buttonClass, "size-11")}
                >
                  <ChevronRight
                    aria-hidden="true"
                    className="size-6 shrink-0"
                  />
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
