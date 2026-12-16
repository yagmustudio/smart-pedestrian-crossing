# Smart Pedestrian Crossing — project website

Website for **Smart Pedestrian Crossing** (project P15), built by Team 7 for XXX497 Engineering
Design at Istanbul Okan University, Fall 2026–2027. It explains what the prototype does, how its
controller decides, what the team built, and lets visitors run the same timing rules in the
browser (the hero signal and the Signal Lab).

Website designed and developed by Yağmur Gökaydınoğlu.

## Setup

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Script                        | What it does                                                         |
| ----------------------------- | -------------------------------------------------------------------- |
| `npm run dev`                 | Development server (Turbopack)                                       |
| `npm run build` / `npm start` | Production build / serve it                                          |
| `npm run lint`                | ESLint (flat config from `eslint-config-next`), fails on any warning |
| `npm run typecheck`           | `tsc --noEmit` (strict, `noUncheckedIndexedAccess`)                  |
| `npm test`                    | Vitest: the signal engine tests                                      |
| `npm run format`              | Prettier with the Tailwind class sorter                              |
| `npm run images`              | Prepares phone photos for the gallery (see below)                    |

No environment variables are needed to build. Optionally set `NEXT_PUBLIC_SITE_URL` to the final
domain; otherwise Vercel's production URL is used for metadata, then `localhost`.

## Folder structure

```
src/
  app/                 routes (/, /system, /prototype, /team), layout, template, 404,
                       metadata files (opengraph-image, icon, sitemap, robots), globals.css (tokens)
  components/
    layout/            header, mobile menu, footer, far curb, scroll walker, skip link, overflow guard
    providers/         Motion config, Lenis smooth scroll, zebra-curtain page transitions
    navigation/        TransitionLink, NavLinks
    motion/            Reveal, RevealText, ImageReveal, Parallax, Magnetic (the only animation primitives)
    signal/            lamps, signal heads, LED digits, push button, hero signal, Signal Lab,
                       six-phase sequence, timing diagram, engine hook
    diagrams/          architecture diagram
    gallery/           grid, cards, lightbox, home track and carousel, placeholder frame
    sections/          page sections grouped by route
    ui/                Container, Section, buttons, tables, definition lists, VMS sign, pictograms
  content/             every word on the site (site, navigation, home, system, prototype, team,
                       timeline, gallery, signal)
  lib/
    signal/            constants.ts (all timings), engine.ts (+ tests), audio.ts, format.ts
    hooks/             useMediaQuery, usePrefersReducedMotion, useInViewport
public/images/project/ project photos
scripts/               prepare-images.mjs
docs/                  DESIGN.md (design notes), CONTENT-TODO.md (facts still to confirm)
```

## Editing content

All copy lives in `src/content/`. Components never contain sentences or numbers of their own.

- Course, team, links, feature flags: `src/content/site.ts`. The supervisor line stays hidden while
  `course.supervisor` is `null`. Repository, poster and presentation links appear only when set.
- Timings: `src/lib/signal/constants.ts` is the only place timing numbers exist. Copy, tables,
  diagrams, the hero signal and the Signal Lab all read from it, so a change there updates the
  whole site.
- Team and roles: `src/content/team.ts`. Turkish names carry `lang: "tr"` so screen readers
  pronounce them correctly.
- Milestones: `src/content/timeline.ts`.
- `docs/CONTENT-TODO.md` lists the facts that are still missing on purpose.

## Adding project images (3 steps)

1. Put the photo in `public/images/project/` as JPG, PNG, WebP or AVIF, named with a two-digit
   order prefix and kebab-case, e.g. `01-front-view.jpg` (portrait 4:5 recommended, long edge
   ≤ 2400 px, ≤ 700 KB). For phone photos, drop them into `assets-raw/project/` and run
   `npm run images` instead: it rotates them upright, resizes them, **strips all metadata
   including GPS location**, and records blur placeholders in `src/content/gallery.meta.json`.
   iPhone HEIC files are rejected: export them as JPEG first.
2. In `src/content/gallery.ts`, set `src` on the matching entry (or add an entry) and check the
   `alt` text describes what is actually visible. `featured: true` puts it in the home teaser.
3. Done. No UI code changes. Entries with `src: null` show a designed placeholder frame.

## How the signal engine mirrors the firmware

`src/lib/signal/engine.ts` is a pure TypeScript model of Arduino A. It has no React, no clock and
no randomness: every function takes the current time and returns a new state, which makes it
testable (`engine.test.ts`) and lets the hero, the Signal Lab and the tests share one source of
truth.

| Firmware                                                                     | Engine                                                                                                                                        |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `loop()` reads the button (D4), the Gate B line (D8) and the Gate A sensor   | `registerInput()`: a new button request is worth 2 points, extra presses 1, a gate detection opens a request worth 1 and is otherwise ignored |
| Start when `pedRequestPending` and `now − lastCycleEndMs ≥ MIN_CAR_GREEN_MS` | `advance()` starts the crossing at `max(requestAt, lastCycleEndAt + 5 s)`                                                                     |
| `calculatePedGreenDuration()`                                                | `walkDurationMs()`: 5 s + 2 s × score, limited to 5–15 s                                                                                      |
| `runCrossingSequence()`: yellow → walk with buzzer → clearance → reset       | `advance()` walks every phase boundary in order, even after a long pause; `deriveOutputs()` gives lamps, countdown and buzzer pattern         |
| The sequence blocks `loop()`                                                 | Inputs during a crossing are ignored and logged                                                                                               |
| Boot counts as a cycle end                                                   | `createInitialState()`; the hero starts as if vehicles had already had their minimum green                                                    |

If the `.ino` files are added to `docs/source/firmware/`, they become the source of truth and
the engine should be checked against them.

## Deploying to Vercel

Import the repository in Vercel and keep the default Next.js settings. Every route is static. Set
`NEXT_PUBLIC_SITE_URL` once the final domain is known (optional).

## Architecture decisions

- **Motion for most animation, GSAP for two set-pieces.** Motion's declarative `whileInView` and
  `useScroll` cover reveals, parallax and the hero. GSAP's scrubbed, labelled timelines with
  pinning are used only for the six-phase sequence and the home gallery track, and are imported
  only by those components so other routes don't download them.
- **Lenis** smooths mouse-wheel scrolling only and runs on Motion's frame loop; touch scrolling
  stays native and it respects reduced motion.
- **Native `<dialog>`** for the menu and the lightbox: `showModal()` provides the focus trap, Esc
  handling and an inert background without a library.
- **No UI kit.** The design is specific (signal housings, lane markings, LED digits), so a kit
  would mostly be overridden. Small typed components are easier to explain.
- **Server Components by default**, with small client islands for interactive parts.
- **Accessibility:** WCAG 2.2 AA target, reduced-motion and no-JavaScript fallbacks, one polite
  live region per signal, colour never the only cue.

## Credits

Team 7, Istanbul Okan University: Hussain Habeeb Saeed Al Yaqoob (team leader), Efe Ahmet
Akbulut, Talha Emin Koptur, Mehmet Emin Güler, İsmail Sekman, Abubakar Umar Muhammad, Sude Naz
Zurnacı, Selena Paşa, Momen Ahmad Abueed, Yağmur Gökaydınoğlu.

Typefaces: Overpass, Atkinson Hyperlegible Next and Atkinson Hyperlegible Mono (Google Fonts).
Icons: Lucide.
