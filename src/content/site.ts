import { TIMING } from "@/lib/signal/constants";
import { secondsValue } from "@/lib/signal/format";

/** Site-wide facts (brief section 2.1). Edit values here; components read them. */

export type SiteDocument = {
  label: string;
  href: string; // file in /public, e.g. "/documents/poster.pdf"
  sizeLabel?: string; // e.g. "PDF, 2.1 MB"
};

export type SiteLinks = {
  repository?: string;
  poster?: string;
  presentation?: string;
};

function resolveSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}

export const site = {
  name: "Smart Pedestrian Crossing",
  shortName: "Smart Crossing",
  projectCode: "P15",
  description: `A pedestrian signal concept by Team 7 at Istanbul Okan University that gives slower walkers more time to cross. The prototype adapts a ${secondsValue(TIMING.walkMinMs)}–${secondsValue(TIMING.walkMaxMs)}-second walk phase to demand from two ultrasonic sensors and a push button.`,
  url: resolveSiteUrl(),
  team: {
    name: "Team 7",
    summary: "10 students from 7 engineering disciplines",
  },
  course: {
    code: "XXX497",
    name: "XXX497 Engineering Design",
    kind: "Multidisciplinary team project course",
    faculty: "Faculty of Engineering and Natural Sciences",
    university: "Istanbul Okan University",
    term: "Fall 2026–2027",
    /** Shown in the footer and the Team course block, with lang="tr". Set to null to hide it. */
    supervisor: "Prof. Dr. Cihan Kıvanç" as string | null,
  },
  prototypeInstalled: "2026-12-09",
  juryDate: "2026-12-29",
  sdg: {
    goal: "UN SDG 11, Sustainable cities and communities",
    target: "11.2",
    targetText: "safe, accessible transport for all",
  },
  credits: {
    websiteLabel: "Website designed and developed by",
    website: "Yağmur Gökaydınoğlu",
  },
  copyright: "© 2026 Team 7",
  /** Optional links. Each one renders only when set. */
  links: {} as SiteLinks,
  /**
   * Downloadable files for the Team page. Empty: the Documents section does not render.
   * Add one with one line, e.g. { label: "Poster", href: "/documents/poster.pdf", sizeLabel: "PDF, 2.1 MB" },
   * after putting the file in public/documents/. A listed file that is missing is skipped.
   */
  documents: [] as SiteDocument[],
  features: {
    showDesignEvolution: true,
  },
} as const;

/** Course block shown in the hero and the mobile menu. */
export const courseFacts = [
  { term: "Course", detail: site.course.name },
  { term: "Team", detail: `${site.team.name}, project ${site.projectCode}` },
  { term: "University", detail: site.course.university },
  { term: "Term", detail: site.course.term },
];

/** "9 December 2026" from an ISO date, without depending on the runtime locale. */
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return `${day} ${months[(month ?? 1) - 1]} ${year}`;
}

/** 404 page. */
export const notFoundCopy = {
  title: "This page doesn't exist.",
  back: { label: "Back to the overview", href: "/" },
};
