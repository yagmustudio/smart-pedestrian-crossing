# Content to confirm or provide

Items here are deliberately missing from the site, or were resolved. Fill them in where noted;
nothing else changes.

| Item                                                               | Where it goes                                                               | Status                                                                                                |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Supervisor's name                                                  | `src/content/site.ts` → `course.supervisor`                                 | Done: Prof. Dr. Cihan Kıvanç (footer and Team course block, `lang="tr"`)                              |
| Confirmation of individual roles (team table, "Who built it" list) | `src/content/team.ts`, `src/content/prototype.ts`                           | Needs team sign-off                                                                                   |
| Arduino B sensor pins                                              | `src/content/system.ts` → pin map; architecture diagram                     | Done: Trig D2, Echo D3, from `arduino_B.txt:1–2`                                                      |
| Current-limiting resistor values for the LEDs                      | —                                                                           | Not shown: values not available, so they stay off the site                                            |
| Poster PDF                                                         | `public/documents/` + one entry in `site.documents` (see README)            | Not provided; optional                                                                                |
| Presentation PDF                                                   | `public/documents/` + one entry in `site.documents` (see README)            | Not provided; optional                                                                                |
| Repository URL                                                     | `src/content/site.ts` → `links.repository`                                  | Not provided; optional                                                                                |
| Production URL                                                     | `NEXT_PUBLIC_SITE_URL` on Vercel (optional; Vercel's URL is used otherwise) | Optional                                                                                              |
| Project photos                                                     | `public/images/project/` + `src/content/gallery.ts`                         | Done: 6 photos. 6 more were held back (see the photo report); add any you approve with one entry each |
| Arduino firmware                                                   | `docs/source/firmware/`                                                     | Done: the site matches it, see `docs/FIRMWARE-NOTES.md`                                               |
