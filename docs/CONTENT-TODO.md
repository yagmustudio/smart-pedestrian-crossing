# Content to confirm or provide

Items here are deliberately missing from the site. Fill them in where noted; nothing else changes.

| Item                                                               | Where it goes                                                                         | Status               |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------- | -------------------- |
| Supervisor's name                                                  | `src/content/site.ts` → `course.supervisor` (currently `null`, so the line is hidden) | Needed               |
| Confirmation of individual roles (team table, "Who built it" list) | `src/content/team.ts`, `src/content/prototype.ts`                                     | Needs team sign-off  |
| Arduino B sensor pins (HC-SR04 Gate B Trig/Echo)                   | `src/content/system.ts` → pin map; architecture diagram labels                        | Unconfirmed, omitted |
| Current-limiting resistor values for the LEDs                      | `src/content/prototype.ts` → hardware table                                           | Unconfirmed, omitted |
| Poster PDF                                                         | `public/documents/` + `src/content/site.ts` → `links.poster` and `documents`          | Not provided         |
| Presentation PDF                                                   | `public/documents/` + `src/content/site.ts` → `links.presentation` and `documents`    | Not provided         |
| Repository URL                                                     | `src/content/site.ts` → `links.repository`                                            | Not provided         |
| Production URL                                                     | `NEXT_PUBLIC_SITE_URL` on Vercel (optional; Vercel's URL is used otherwise)           | Optional             |
| Project photos (8 planned shots)                                   | `public/images/project/` + one line each in `src/content/gallery.ts`                  | Placeholders shown   |
| Arduino firmware (`.ino`)                                          | `docs/source/firmware/`; the signal engine will be checked against it                 | Not provided         |
