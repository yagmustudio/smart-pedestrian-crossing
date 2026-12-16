import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { withImageMeta } from "@/components/gallery/imageMeta";
import { Section, SectionHeader } from "@/components/ui/Section";
import { gallery } from "@/content/gallery";
import { galleryCopy } from "@/content/prototype";

const TITLE_ID = "project-images-title";

/** The page's bold moment: every project image, opening in a lightbox. */
export function ProjectImagesSection() {
  return (
    <Section id="project-images" labelledBy={TITLE_ID}>
      <SectionHeader id={TITLE_ID} title={galleryCopy.heading} />
      <div className="mt-12 lg:mt-20">
        <GalleryGrid items={withImageMeta(gallery)} />
      </div>
    </Section>
  );
}
