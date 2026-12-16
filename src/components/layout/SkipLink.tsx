import { menuCopy } from "@/content/navigation";

/** First focusable element; jumps past the header to the main content. */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="fixed top-[max(8px,env(safe-area-inset-top))] left-[max(8px,env(safe-area-inset-left))] z-[110] -translate-y-[200%] rounded-control bg-paint px-4 py-3 font-semibold text-asphalt focus-visible:translate-y-0 focus-visible:outline-asphalt"
    >
      {menuCopy.skipLink}
    </a>
  );
}
