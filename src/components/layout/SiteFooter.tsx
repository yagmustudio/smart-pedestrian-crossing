import { ExternalLink } from "lucide-react";
import { TransitionLink } from "@/components/navigation/TransitionLink";
import { DefinitionList } from "@/components/ui/DefinitionList";
import { Pictogram } from "@/components/ui/Pictogram";
import { mainNav } from "@/content/navigation";
import { site } from "@/content/site";

const optionalLinks = [
  { label: "Source code", href: site.links.repository },
  { label: "Poster (PDF)", href: site.links.poster },
  { label: "Presentation (PDF)", href: site.links.presentation },
].filter((link): link is { label: string; href: string } => Boolean(link.href));

/** Footer on the far curb: wordmark, navigation, course block and credits. */
export function SiteFooter() {
  return (
    <footer className="surface-curb pb-[max(32px,env(safe-area-inset-bottom))]">
      <div className="container-page">
        <div className="grid-page gap-y-10 pt-12 rule-t">
          <div className="col-span-full sm:col-span-4 lg:col-span-4">
            <p className="inline-flex items-center gap-2.5 font-display text-h3">
              <span className="grid size-8 shrink-0 place-items-center rounded-box bg-asphalt">
                <Pictogram figure="walking" className="h-5 text-light-walk" />
              </span>
              {site.name}
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="col-span-2 sm:col-span-4 lg:col-span-2"
          >
            <ul className="flex flex-col gap-1">
              {mainNav.map((item) => (
                <li key={item.href}>
                  <TransitionLink
                    href={item.href}
                    className="inline-flex min-h-11 items-center font-semibold link-underline"
                  >
                    {item.label}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-full text-small sm:col-span-8 lg:col-span-6">
            <DefinitionList
              tone="curb"
              items={[
                { term: "Course", detail: site.course.name },
                { term: "University", detail: site.course.university },
                { term: "Faculty", detail: site.course.faculty },
                { term: "Term", detail: site.course.term },
                ...(site.course.supervisor
                  ? [
                      {
                        term: "Supervisor",
                        detail: site.course.supervisor,
                        lang: "tr",
                      },
                    ]
                  : []),
              ]}
            />
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 pt-6 text-small text-curb-ink-soft rule-t sm:flex-row sm:items-center sm:justify-between">
          <p>
            {site.credits.websiteLabel}{" "}
            <span lang="tr">{site.credits.website}</span>
          </p>
          {optionalLinks.length > 0 ? (
            <ul className="flex flex-wrap gap-x-6">
              {optionalLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="inline-flex min-h-11 items-center gap-1.5 text-asphalt link-underline"
                  >
                    {link.label}
                    <ExternalLink aria-hidden="true" className="size-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          <p>{site.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
