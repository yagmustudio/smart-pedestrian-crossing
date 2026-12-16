/** Dated milestones (brief section 2.6). Dates only, never course week numbers. */

export type Milestone = { date: string; title: string; body: string };

export const timeline = {
  heading: "From first meeting to jury",
  milestones: [
    {
      date: "2026-11-03",
      title: "First team meeting",
      body: "Concept presented, parts proposed, roles assigned.",
    },
    {
      date: "2026-11-10",
      title: "Flowchart and parameters",
      body: "Final flowchart, prototype concept image and parameters document completed. Push button kept as a backup.",
    },
    {
      date: "2026-11-25",
      title: "Code nearly complete",
      body: "Arduino code nearly complete. Missing resistors identified. Presentation started.",
    },
    {
      date: "2026-12-09",
      title: "Prototype installed",
      body: "Physical prototype installed. Presentation date confirmed.",
    },
    {
      date: "2026-12-29",
      title: "Jury presentation",
      body: "The project is presented to the jury.",
    },
  ] satisfies Milestone[],
};
