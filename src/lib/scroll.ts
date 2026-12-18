import type Lenis from "lenis";

/**
 * Resolves once the element for `hash` is in the document, or after `timeoutMs`.
 * After a route change the new page can render a few frames after the pathname
 * updates, so a cross-page `#hash` link has to wait for its target.
 */
export function waitForTarget(
  hash: string | null,
  timeoutMs: number,
): Promise<void> {
  const id = hash ? decodeURIComponent(hash.replace(/^#/, "")) : "";
  if (!id) return Promise.resolve();
  const start = performance.now();
  return new Promise((resolve) => {
    (function check() {
      if (document.getElementById(id) || performance.now() - start >= timeoutMs)
        resolve();
      else requestAnimationFrame(check);
    })();
  });
}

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
    // Lenis clamps every scroll to its cached page height. Right after a route change
    // that cache can still describe the shorter page from the swap, which would clamp a
    // target further down to the top, so re-measure first.
    lenis.resize();
    lenis.scrollTo(el, { offset: -margin, immediate, force: true });
  } else {
    el.scrollIntoView({ behavior: immediate ? "auto" : "smooth" });
  }

  // Move keyboard focus with the scroll so the next Tab continues from the target.
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}
