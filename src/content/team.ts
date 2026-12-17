/** Team members and disciplines (brief section 2.5). Names exactly as written. */
import { formatDate, site } from "./site";

export type Discipline =
  | "computer"
  | "software"
  | "electrical"
  | "mechatronics"
  | "mechanical"
  | "industrial"
  | "civil";

export type Member = {
  name: string;
  /** "tr" for Turkish names, so screen readers pronounce them correctly. */
  lang?: "tr";
  discipline: Discipline;
  contribution: string;
  leader?: boolean;
};

/** Poster order. `responsibility` is the discipline-level lane label from the team poster. */
export const disciplines: {
  id: Discipline;
  name: string;
  responsibility: string;
}[] = [
  {
    id: "computer",
    name: "Computer Engineering",
    responsibility: "Detection and decision logic",
  },
  {
    id: "software",
    name: "Software Engineering",
    responsibility: "Simulation and website",
  },
  {
    id: "electrical",
    name: "Electrical and Electronics Engineering",
    responsibility: "Sensor circuits and power",
  },
  {
    id: "mechatronics",
    name: "Mechatronics Engineering",
    responsibility: "Sensor and controller integration",
  },
  {
    id: "mechanical",
    name: "Mechanical Engineering",
    responsibility: "Housing and mounting",
  },
  {
    id: "industrial",
    name: "Industrial Engineering",
    responsibility: "Requirements, KPIs and survey",
  },
  {
    id: "civil",
    name: "Civil Engineering",
    responsibility: "Location, layout and standards",
  },
];

export const members: Member[] = [
  {
    name: "Hussain Habeeb Saeed Al Yaqoob",
    discipline: "mechanical",
    leader: true,
    contribution:
      "Coordination, meetings, weekly reports and presentation. Prototype base and mounting.",
  },
  {
    name: "Efe Ahmet Akbulut",
    lang: "tr",
    discipline: "computer",
    contribution: "Arduino decision logic. Physical installation.",
  },
  {
    name: "Talha Emin Koptur",
    lang: "tr",
    discipline: "computer",
    contribution: "Arduino code. Parts sourcing. Physical installation.",
  },
  {
    name: "Mehmet Emin Güler",
    lang: "tr",
    discipline: "electrical",
    contribution: "Sensor and push-button circuits and power. Wiring.",
  },
  {
    name: "İsmail Sekman",
    lang: "tr",
    discipline: "mechatronics",
    contribution:
      "Sensor and controller integration. Wiring. Support with parts.",
  },
  {
    name: "Abubakar Umar Muhammad",
    discipline: "civil",
    contribution:
      "Crossing layout and standards. Wiring. Vehicle timing check.",
  },
  {
    name: "Sude Naz Zurnacı",
    lang: "tr",
    discipline: "industrial",
    contribution:
      "Poster. Requirements and KPIs. Cost analysis and potential customers.",
  },
  {
    name: "Selena Paşa",
    lang: "tr",
    discipline: "software",
    contribution: "Website and poster support.",
  },
  {
    name: "Momen Ahmad Abueed",
    discipline: "software",
    contribution: "Website and poster support.",
  },
  {
    name: "Yağmur Gökaydınoğlu",
    lang: "tr",
    discipline: "software",
    contribution: "Website design and development.",
  },
];

export function membersOf(discipline: Discipline): Member[] {
  return members.filter((m) => m.discipline === discipline);
}

/** Look up a member by display name, e.g. to mark `lang="tr"` in credit lists. */
export function memberByName(name: string): Member | undefined {
  return members.find((m) => m.name === name);
}

export const teamHeader = {
  title: site.team.name,
  lead: "Ten students from seven engineering disciplines designed and built Smart Pedestrian Crossing for the XXX497 Engineering Design course at Istanbul Okan University.",
};

export const lanesCopy = {
  heading: "Seven disciplines, one crossing",
  leaderLabel: "Team leader",
  shared: {
    name: "Shared by everyone",
    responsibility: "Weekly reports, poster and cost review",
  },
};

export const courseBlock = {
  heading: "Course",
  items: [
    {
      term: "Course",
      detail: `${site.course.name} (${site.course.kind.toLowerCase()})`,
    },
    { term: "Faculty", detail: site.course.faculty },
    { term: "University", detail: site.course.university },
    { term: "Term", detail: site.course.term },
    ...(site.course.supervisor
      ? [{ term: "Supervisor", detail: site.course.supervisor, lang: "tr" }]
      : []),
    { term: "Jury presentation", detail: formatDate(site.juryDate) },
  ],
};

export const documentsCopy = {
  heading: "Documents",
  download: (label: string) => `Download ${label}`,
};

export const creditsCopy = {
  heading: "Credits",
  label: site.credits.websiteLabel,
  name: site.credits.website,
};

export const teamFarCurb = {
  next: { label: "Back to the overview", href: "/" },
};
