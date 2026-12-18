"use client";

import { useLenis } from "lenis/react";
import { stagger, useAnimate } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { EASE } from "@/components/motion/easing";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import { scrollToTarget, waitForTarget } from "@/lib/scroll";

const BAR_COUNT = 8;
const COVER_S = 0.28; // + stagger ≈ 400 ms
const REVEAL_S = 0.36; // + stagger ≈ 500 ms
const BAR_STAGGER_S = 0.018;
const FAIL_SAFE_MS = 2000;
/** How long the closed curtain waits for a `#hash` target on the new page. */
const TARGET_WAIT_MS = 1500;

type TransitionContextValue = {
  /** Plays the zebra curtain, then navigates to an internal href. */
  navigate: (href: string) => void;
};

const TransitionContext = createContext<TransitionContextValue | null>(null);

export function useTransitionNavigate(): TransitionContextValue["navigate"] {
  const ctx = useContext(TransitionContext);
  if (!ctx)
    throw new Error(
      "useTransitionNavigate must be used inside TransitionProvider",
    );
  return ctx.navigate;
}

type Pending = { fromPath: string; hash: string | null };

/**
 * Zebra-curtain page transitions. Flow: cover (~400 ms) → router.push →
 * pathname changes → scroll to top or hash → reveal (~500 ms).
 * If the route is slow, a fail-safe opens the curtain after 2 s, but the
 * scroll to the #hash still runs when the route arrives.
 * Back/forward never plays the curtain because it never calls `navigate`.
 */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const reducedMotion = usePrefersReducedMotion();
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const [active, setActive] = useState(false);
  /** A navigation whose new route has not arrived yet. */
  const pending = useRef<Pending | null>(null);
  /** The curtain is closed. */
  const covered = useRef(false);
  const failSafe = useRef<number | null>(null);

  /** Opens the curtain. Safe to call twice (fail-safe, then arrival). */
  const reveal = useCallback(async () => {
    if (!covered.current) return;
    covered.current = false;
    if (failSafe.current !== null) window.clearTimeout(failSafe.current);
    failSafe.current = null;
    await animate(
      "[data-curtain-bar]",
      { y: ["0%", "-100%"] },
      { duration: REVEAL_S, ease: EASE.arrive, delay: stagger(BAR_STAGGER_S) },
    );
    await animate(
      "[data-curtain-bar]",
      { scaleY: 0, y: "0%" },
      { duration: 0 },
    );
    setActive(false);
  }, [animate]);

  /** The new route has arrived: jump to its #hash target (or the top), then open the curtain. */
  const arrive = useCallback(async () => {
    const current = pending.current;
    if (!current) return;
    pending.current = null;
    await waitForTarget(current.hash, TARGET_WAIT_MS);
    scrollToTarget(lenis, current.hash, { immediate: true });
    await reveal();
  }, [lenis, reveal]);

  const navigate = useCallback(
    async (href: string) => {
      const url = new URL(href, window.location.href);
      const target = url.pathname + url.search + url.hash;
      if (reducedMotion || covered.current) {
        router.push(target);
        return;
      }

      pending.current = {
        fromPath: window.location.pathname,
        hash: url.hash || null,
      };
      covered.current = true;
      setActive(true);
      await animate(
        "[data-curtain-bar]",
        { scaleY: [0, 1] },
        { duration: COVER_S, ease: EASE.switch, delay: stagger(BAR_STAGGER_S) },
      );
      router.push(target, { scroll: false });
      // Only opens the curtain; the pending scroll still happens when the route arrives.
      failSafe.current = window.setTimeout(() => void reveal(), FAIL_SAFE_MS);
    },
    [animate, reveal, reducedMotion, router],
  );

  useEffect(() => {
    if (pending.current && pathname !== pending.current.fromPath) void arrive();
  }, [pathname, arrive]);

  useEffect(
    () => () => {
      if (failSafe.current !== null) window.clearTimeout(failSafe.current);
    },
    [],
  );

  return (
    <TransitionContext.Provider value={{ navigate }}>
      {children}
      <div
        ref={scope}
        aria-hidden="true"
        data-active={active}
        className="pointer-events-none fixed inset-0 z-[100] flex data-[active=true]:pointer-events-auto"
      >
        {Array.from({ length: BAR_COUNT }, (_, i) => (
          <div
            key={i}
            data-curtain-bar=""
            className={`h-full flex-1 origin-bottom ${i % 2 === 0 ? "bg-paint" : "bg-asphalt-deep"}`}
            style={{ transform: "scaleY(0)" }}
          />
        ))}
      </div>
    </TransitionContext.Provider>
  );
}
