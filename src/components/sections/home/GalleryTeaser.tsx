import { GalleryCarousel } from "@/components/gallery/GalleryCarousel";
import { GalleryTrack } from "@/components/gallery/GalleryTrack";
import { withImageMeta } from "@/components/gallery/imageMeta";
import { TextLink } from "@/components/ui/Button";
import { Container, Grid } from "@/components/ui/Container";
import { SPAN } from "@/components/ui/Section";
import { gallery } from "@/content/gallery";
import { galleryTeaser } from "@/content/home";
import { cn } from "@/lib/cn";

const TITLE_ID = "gallery-teaser-title";
const MAX_FEATURED = 6;

type GalleryTeaserProps = {
  /** Side of the link column; alternate it with the neighbouring sections. */
  bodyStart?: "left" | "right";
};

/**
 * F. Featured project images. ≥ 1024 px: a full-bleed pinned horizontal track (3-up row
 * without motion); below: a swipe carousel. Renders nothing while no item is featured.
 */
export function GalleryTeaser({ bodyStart = "right" }: GalleryTeaserProps) {
  const items = withImageMeta(
    gallery.filter((item) => item.featured).slice(0, MAX_FEATURED),
  );
  if (items.length === 0) return null;

  return (
    <section
      id="project-images"
      aria-labelledby={TITLE_ID}
      className="section-pad"
    >
      <Container>
        <Grid className="gap-y-6 lg:gap-y-8">
          <h2
            id={TITLE_ID}
            className={cn("font-display text-h2", SPAN.headline)}
          >
            {galleryTeaser.heading}
          </h2>
          <p className={bodyStart === "left" ? SPAN.bodyLeft : SPAN.bodyRight}>
            <TextLink href={galleryTeaser.link.href} className="text-body-lg">
              {galleryTeaser.link.label}
            </TextLink>
          </p>
        </Grid>
      </Container>
      <div className="mt-12 hidden lg:mt-16 lg:block">
        <GalleryTrack items={items} />
      </div>
      <div className="mt-12 lg:hidden">
        <GalleryCarousel items={items} label={galleryTeaser.heading} />
      </div>
    </section>
  );
}
