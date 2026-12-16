"use client";

import { useLenis } from "lenis/react";
import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";
import { useTransitionNavigate } from "@/components/providers/TransitionProvider";
import { usePrefersReducedMotion } from "@/lib/hooks/usePrefersReducedMotion";
import { scrollToTarget } from "@/lib/scroll";

type TransitionLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
};

/**
 * next/link that plays the zebra curtain for internal route changes. Modifier
 * keys, middle clicks, new tabs, external links and same-page links keep the
 * browser's normal behaviour; same-page hash links scroll with Lenis.
 */
export function TransitionLink({
  href,
  onClick,
  target,
  ...props
}: TransitionLinkProps) {
  const navigate = useTransitionNavigate();
  const lenis = useLenis();
  const reducedMotion = usePrefersReducedMotion();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    if (target && target !== "_self") return;

    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return;

    if (url.pathname === window.location.pathname) {
      if (!url.hash) return;
      event.preventDefault();
      window.history.pushState(null, "", url.hash);
      scrollToTarget(lenis, url.hash, { immediate: reducedMotion });
      return;
    }

    event.preventDefault();
    navigate(href);
  }

  return <Link href={href} target={target} onClick={handleClick} {...props} />;
}
