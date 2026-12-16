import type { ReactNode } from "react";

/**
 * Re-mounts on every navigation. Opacity-only fade: a transform here would
 * break position: fixed and GSAP pinning for everything inside the page.
 */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="motion-safe:animate-page-enter">{children}</div>;
}
