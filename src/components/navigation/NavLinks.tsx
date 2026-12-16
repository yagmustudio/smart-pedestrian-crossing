"use client";

import { usePathname } from "next/navigation";
import { mainNav } from "@/content/navigation";
import { cn } from "@/lib/cn";
import { TransitionLink } from "./TransitionLink";

export function isCurrent(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

/** A tiny lit walk lamp marking the current page. */
export function CurrentDot({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block size-1.5 rounded-full bg-light-walk shadow-[0_0_6px_1px_color-mix(in_srgb,var(--color-light-walk)_55%,transparent)]",
        className,
      )}
    />
  );
}

/** Desktop header links. */
export function NavLinks() {
  const pathname = usePathname();
  return (
    <ul className="flex items-center gap-1">
      {mainNav.map((item) => {
        const current = isCurrent(pathname, item.href);
        return (
          <li key={item.href}>
            <TransitionLink
              href={item.href}
              aria-current={current ? "page" : undefined}
              className={cn(
                "group inline-flex min-h-11 items-center gap-2 px-3 text-small font-semibold transition-colors duration-200 hover:text-paint",
                current ? "text-paint" : "text-paint-worn",
              )}
            >
              <CurrentDot className={current ? "opacity-100" : "opacity-0"} />
              <span className="decoration-1 underline-offset-[0.3em] group-hover:underline">
                {item.label}
              </span>
            </TransitionLink>
          </li>
        );
      })}
    </ul>
  );
}
