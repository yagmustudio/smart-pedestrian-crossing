import type { ReactNode } from "react";
import { Magnetic } from "@/components/motion/Magnetic";
import { TransitionLink } from "@/components/navigation/TransitionLink";

type FarCurbProps = {
  next: { label: string; href: string };
  secondary?: { label: string; href: string };
  children?: ReactNode;
};

/**
 * The far curb: the light band every page ends on, joined by a hard edge to
 * the asphalt above. Holds the large "next" link; the footer continues the band.
 */
export function FarCurb({ next, secondary, children }: FarCurbProps) {
  return (
    <section aria-label="Next" className="surface-curb">
      <div className="container-page pt-[clamp(72px,10vw,160px)] pb-[clamp(48px,6vw,96px)]">
        {children}
        <Magnetic>
          <TransitionLink
            href={next.href}
            className="inline-block font-display text-display-2 link-underline [text-decoration-thickness:2px] hover:[text-decoration-thickness:4px]"
          >
            {next.label}
          </TransitionLink>
        </Magnetic>
        {secondary ? (
          <p className="mt-8">
            <TransitionLink
              href={secondary.href}
              className="text-body-lg font-semibold link-underline"
            >
              {secondary.label}
            </TransitionLink>
          </p>
        ) : null}
      </div>
    </section>
  );
}
