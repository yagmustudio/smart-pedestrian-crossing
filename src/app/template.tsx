"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Set once the first page has hydrated; later template mounts are client navigations. */
const session = { hydrated: false };

/**
 * Re-mounts on every navigation. Opacity-only fade: a transform here would
 * break position: fixed and GSAP pinning for everything inside the page.
 *
 * The fade runs only after a client-side navigation, never on the first load:
 * content first painted at opacity 0 is not counted for Largest Contentful
 * Paint, which would make the browser measure LCP on a much later element.
 */
export default function Template({ children }: { children: ReactNode }) {
  const [fadeIn] = useState(() => session.hydrated);

  useEffect(() => {
    session.hydrated = true;
  }, []);

  return (
    <div className={fadeIn ? "motion-safe:animate-page-enter" : undefined}>
      {children}
    </div>
  );
}
