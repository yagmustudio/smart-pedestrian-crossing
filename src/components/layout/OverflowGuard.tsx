"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const TOLERANCE_PX = 1;

/**
 * Development only: logs every element whose right edge sticks out past the
 * viewport, so horizontal overflow is fixed at the cause instead of hidden.
 */
export function OverflowGuard() {
  const pathname = usePathname();

  useEffect(() => {
    function check() {
      const limit = window.innerWidth + TOLERANCE_PX;
      const offenders = Array.from(
        document.body.querySelectorAll<HTMLElement>("*"),
      ).filter((el) => {
        if (el.closest("[data-overflow-ok]")) return false;
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.right > limit;
      });
      if (offenders.length > 0) {
        console.warn(
          `[OverflowGuard] ${offenders.length} element(s) overflow ${pathname}`,
          offenders,
        );
      }
    }
    const timer = window.setTimeout(check, 1500);
    window.addEventListener("resize", check);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", check);
    };
  }, [pathname]);

  return null;
}
