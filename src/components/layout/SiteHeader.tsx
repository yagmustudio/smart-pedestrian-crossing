"use client";

import { Menu } from "lucide-react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { Magnetic } from "@/components/motion/Magnetic";
import { NavLinks } from "@/components/navigation/NavLinks";
import { TransitionLink } from "@/components/navigation/TransitionLink";
import { menuCopy, signalLabLink } from "@/content/navigation";
import { cn } from "@/lib/cn";
import { MobileMenu } from "./MobileMenu";
import { ScrollWalker } from "./ScrollWalker";
import { Wordmark } from "./Wordmark";

const SOLID_AFTER_PX = 80;
const HIDE_AFTER_PX = 160;

/**
 * Fixed header. Transparent over the hero, solid after 80 px, hides while
 * scrolling down past 160 px and returns on scroll up. Stays visible while it
 * holds focus or the menu is open.
 */
export function SiteHeader() {
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  const [hiddenByScroll, setHiddenByScroll] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useMotionValueEvent(scrollY, "change", (y) => {
    const previous = scrollY.getPrevious() ?? 0;
    setSolid(y > SOLID_AFTER_PX);
    if (y <= HIDE_AFTER_PX) setHiddenByScroll(false);
    else if (y > previous) setHiddenByScroll(true);
    else if (y < previous) setHiddenByScroll(false);
  });

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const hidden = hiddenByScroll && !hasFocus && !menuOpen;

  return (
    <header
      onFocus={() => setHasFocus(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setHasFocus(false);
      }}
      className={cn(
        "fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)] transition-[transform,background-color,border-color] duration-300 ease-switch",
        "border-b",
        solid
          ? "border-paint/12 bg-asphalt/80 backdrop-blur-[12px]"
          : "border-transparent bg-transparent",
        hidden && "-translate-y-full",
      )}
    >
      <div className="container-page flex h-[var(--header-h)] items-center justify-between gap-3">
        <Wordmark />

        <nav
          aria-label={menuCopy.navLabel}
          className="hidden items-center gap-4 lg:flex"
        >
          <NavLinks />
          <Magnetic>
            <TransitionLink
              href={signalLabLink.href}
              className="inline-flex min-h-11 items-center rounded-control border border-paint-worn px-4 text-small font-semibold transition-[background-color,border-color] duration-200 hover:border-paint hover:bg-paint/8"
            >
              {signalLabLink.label}
            </TransitionLink>
          </Magnetic>
        </nav>

        <button
          ref={toggleRef}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          aria-label={menuCopy.open}
          onClick={() => setMenuOpen(true)}
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-control px-2 text-small font-semibold lg:hidden"
        >
          <Menu aria-hidden="true" className="size-5" />
          <span aria-hidden="true" className="hidden min-[360px]:inline">
            {menuCopy.open}
          </span>
        </button>
      </div>

      <ScrollWalker />
      <MobileMenu
        open={menuOpen}
        onClose={closeMenu}
        returnFocusRef={toggleRef}
      />
    </header>
  );
}
