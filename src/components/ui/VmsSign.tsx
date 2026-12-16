"use client";

import { Pause, Play } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type Ref,
} from "react";
import { vms } from "@/content/home";
import { useInViewport } from "@/lib/hooks/useInViewport";
import { MEDIA, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";

const TITLE_ID = "vms-title";

/** Dot pitch in px and time per one-dot step. Phones get finer dots and a slower crawl. */
const SIGN = {
  mobile: { pitch: 4, stepMs: 48 },
  desktop: { pitch: 6, stepMs: 40 },
} as const;

/** The messages of one loop. `lang` marks the Turkish line for pronunciation. */
function MessageRun({ ref }: { ref?: Ref<HTMLSpanElement> }) {
  return (
    <span ref={ref} className="inline-flex items-center gap-[1.5em] pr-[1.5em]">
      {vms.messages.map((message) => (
        <span key={message.text} lang={message.lang}>
          {message.text}
        </span>
      ))}
    </span>
  );
}

/**
 * D. Road variable message sign. A static LED-dot mask sits over a duplicated
 * text track that moves in whole-dot steps (`steps()` timing), so the letters
 * jump from dot to dot like a real sign. The track is decorative; the messages
 * are also listed for screen readers. A visible button pauses it (WCAG 2.2.2),
 * it stops off-screen, and reduced motion shows one static message.
 */
export function VmsSign() {
  const signRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const runRef = useRef<HTMLSpanElement>(null);
  const animationRef = useRef<Animation | null>(null);

  const reducedMotion = usePrefersReducedMotion();
  const desktop = useMediaQuery(MEDIA.desktop);
  const inViewport = useInViewport(signRef);
  const [paused, setPaused] = useState(false);
  /** Natural width of one message run, as measured. */
  const [runWidth, setRunWidth] = useState(0);

  const { pitch, stepMs } = desktop ? SIGN.desktop : SIGN.mobile;
  // Snapped here, not when measuring: the pitch can change (breakpoint) before the
  // next measurement, and steps() only accepts a whole number of dots.
  const steps = Math.ceil(runWidth / pitch);
  /** Width of one loop in whole dots, so the seam lands on the grid. */
  const loopWidth = steps * pitch;

  useEffect(() => {
    const run = runRef.current;
    if (!run || reducedMotion) return;
    const measure = () => setRunWidth(run.offsetWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(run);
    return () => observer.disconnect();
  }, [reducedMotion]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !steps || reducedMotion) return;
    const animation = track.animate(
      [
        { transform: "translateX(0)" },
        { transform: `translateX(-${steps * pitch}px)` },
      ],
      {
        duration: steps * stepMs,
        iterations: Infinity,
        easing: `steps(${steps}, end)`,
      },
    );
    animationRef.current = animation;
    return () => {
      animation.cancel();
      animationRef.current = null;
    };
  }, [steps, pitch, stepMs, reducedMotion]);

  const playing = !paused && inViewport && !reducedMotion;

  useEffect(() => {
    const animation = animationRef.current;
    if (!animation) return;
    if (playing) animation.play();
    else animation.pause();
  }, [playing, loopWidth, pitch, stepMs]);

  const [firstMessage] = vms.messages;

  return (
    <section id="messages" aria-labelledby={TITLE_ID}>
      <h2 id={TITLE_ID} className="sr-only">
        {vms.label}
      </h2>
      <ul className="sr-only">
        {vms.messages.map((message) => (
          <li key={message.text} lang={message.lang}>
            {message.text}
          </li>
        ))}
      </ul>
      <div
        ref={signRef}
        className="relative flex h-12 items-stretch bg-asphalt-deep lg:h-18"
        style={{ "--pitch": `${pitch}px` } as CSSProperties}
      >
        <div
          aria-hidden="true"
          className="relative min-w-0 flex-1 overflow-hidden"
        >
          {/* Unlit dots of the matrix. */}
          <span className="absolute inset-0 bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-light-amber)_12%,transparent)_40%,transparent_48%)] [background-size:var(--pitch)_var(--pitch)]" />
          {/* Lit dots: the text track shows only through the static dot mask. */}
          <div className="absolute inset-0 flex items-center [mask-image:radial-gradient(circle,#000_44%,transparent_52%)] [mask-size:var(--pitch)_var(--pitch)]">
            <div
              ref={trackRef}
              data-overflow-ok=""
              className="flex shrink-0 font-display text-[2rem] leading-none font-black whitespace-nowrap text-light-amber will-change-transform lg:text-[3.25rem]"
            >
              {reducedMotion && firstMessage ? (
                <span className="pl-[0.5em]" lang={firstMessage.lang}>
                  {firstMessage.text}
                </span>
              ) : (
                <>
                  <div
                    className="shrink-0"
                    style={{ width: loopWidth || undefined }}
                  >
                    <MessageRun ref={runRef} />
                  </div>
                  <div
                    className="shrink-0"
                    style={{ width: loopWidth || undefined }}
                  >
                    <MessageRun />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        {reducedMotion ? null : (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? vms.play : vms.pause}
            className="relative flex w-12 shrink-0 items-center justify-center border-l border-paint/12 text-paint transition-colors duration-200 hover:bg-paint/8 lg:w-18"
          >
            {paused ? (
              <Play aria-hidden="true" size={20} />
            ) : (
              <Pause aria-hidden="true" size={20} />
            )}
          </button>
        )}
      </div>
    </section>
  );
}
