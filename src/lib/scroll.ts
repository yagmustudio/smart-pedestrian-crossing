import type Lenis from "lenis";

/**
 * Scrolls to a `#hash` target (respecting its scroll-margin-top) or to the top.
 * Uses Lenis when it is running, native scrolling otherwise.
 */
export function scrollToTarget(
  lenis: Lenis | undefined,
  hash: string | null,
  { immediate }: { immediate: boolean },
): void {
  const id = hash ? decodeURIComponent(hash.replace(/^#/, "")) : "";
  const el = id ? document.getElementById(id) : null;

  if (!el) {
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
    return;
  }

  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  if (lenis) {
    lenis.scrollTo(el, { offset: -margin, immediate, force: true });
  } else {
    el.scrollIntoView({ behavior: immediate ? "auto" : "smooth" });
  }

  // Move keyboard focus with the scroll so the next Tab continues from the target.
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}
