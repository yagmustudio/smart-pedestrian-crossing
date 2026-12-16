"use client";

import { useLenis } from "lenis/react";
import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type RefObject } from "react";
import { CurrentDot, isCurrent } from "@/components/navigation/NavLinks";
import { TransitionLink } from "@/components/navigation/TransitionLink";
import { DefinitionList } from "@/components/ui/DefinitionList";
import { mainNav, menuCopy, signalLabLink } from "@/content/navigation";
import { courseFacts } from "@/content/site";
import { Wordmark } from "./Wordmark";

type MobileMenuProps = {
  open: boolean;
  onClose: () => void;
  /** The toggle button; focus returns to it when the menu closes. */
  returnFocusRef: RefObject<HTMLButtonElement | null>;
};

/**
 * Full-screen menu on a native <dialog>: showModal() gives the focus trap,
 * Esc and inert background for free. Lenis is stopped while it is open.
 */
export function MobileMenu({ open, onClose, returnFocusRef }: MobileMenuProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lenis = useLenis();
  const pathname = usePathname();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      lenis?.stop();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, lenis]);

  // Close on route change (covers back/forward while the menu is open).
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current !== pathname) {
      lastPath.current = pathname;
      onClose();
    }
  }, [pathname, onClose]);

  function handleClosed() {
    lenis?.start();
    onClose();
    returnFocusRef.current?.focus();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Site menu"
      data-lenis-prevent=""
      onClose={handleClosed}
      className="m-0 h-dvh w-full overflow-y-auto overscroll-contain bg-asphalt p-0 text-paint backdrop:bg-asphalt"
    >
      <div className="container-page flex min-h-full flex-col pt-[env(safe-area-inset-top)] pb-[max(24px,env(safe-area-inset-bottom))]">
        <div className="flex h-[var(--header-h)] items-center justify-between gap-4">
          <Wordmark onNavigate={onClose} />
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-control px-2 text-small font-semibold"
          >
            <X aria-hidden="true" className="size-5" />
            <span className="sr-only min-[360px]:not-sr-only">
              {menuCopy.close}
            </span>
          </button>
        </div>

        <nav aria-label={menuCopy.navLabel} className="py-10">
          <ul className="flex flex-col gap-1">
            {[...mainNav, signalLabLink].map((item, i) => {
              const current =
                item.href === signalLabLink.href
                  ? false
                  : isCurrent(pathname, item.href);
              return (
                <li
                  key={item.href}
                  className="motion-safe:animate-menu-link"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <TransitionLink
                    href={item.href}
                    onClick={onClose}
                    aria-current={current ? "page" : undefined}
                    className="flex min-h-11 items-center gap-4 py-1 font-display text-[clamp(2.5rem,10vw,3.5rem)] leading-[1.05] font-extrabold tracking-[-0.02em]"
                  >
                    <span className="flex w-3 justify-center">
                      {current ? <CurrentDot className="size-2.5" /> : null}
                    </span>
                    <span>{item.label}</span>
                  </TransitionLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-auto pt-6 text-small rule-t">
          <DefinitionList items={courseFacts} />
        </div>
      </div>
    </dialog>
  );
}
