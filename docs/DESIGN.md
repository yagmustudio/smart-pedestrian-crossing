# Design notes

One page, written before Phase 1. Restates the brief (section 3) in working terms.

## Idea

The page is a crossing seen at night. The hero is the near curb with a live signal. Every section
below it is road surface (`asphalt`). The last band of each page is the far curb (`curb`), reached
with a hard edge, never a gradient. The header walker shows how far across the road you are.

Signal colours are light sources. `light-stop`, `light-amber` and `light-walk` only ever appear on
lit lamps, LED dots, VMS dots and diagram bars that encode a signal state. Text, links, buttons
and surfaces use only `paint`, `paint-worn`, `asphalt`, `asphalt-deep`, `curb`, `lens-off`.

## Tokens (Tailwind v4 `@theme` in `src/app/globals.css`)

- Surfaces: `asphalt #202326` (default), `asphalt-deep #16181A` (housings, insets, dialogs),
  `curb #CFCDC6` (far curb), `lens-off #2B2F33` (unlit lamps).
- Ink: `paint #EDECE6` (13.3:1 on asphalt), `paint-worn #A3A6A8` (6.4:1 on asphalt, 7.3:1 on
  asphalt-deep). On curb: `asphalt` (9.9:1), plus one added token `curb-ink-soft #4A4E52` (5.3:1)
  for secondary text, because `paint-worn` cannot be used on a light surface.
- Lines: paint at 12% (tables, header rule), dashed lane markings at 15% with a 16/12 px dash.
- Radius: 0 by default; `rounded-control` 2 px; `rounded-box` 6 px (push-button housing);
  `rounded-housing` 12 px (signal heads); `rounded-full` only for lamps, dots, the button.
- Type: Overpass 800–900 for display (line-height 0.95, −0.02em), Atkinson Hyperlegible Next
  400/600/700 for text, Atkinson Hyperlegible Mono only inside `<code>`. All three load with
  `latin` + `latin-ext` (verified in `next/font` data). Fluid steps `display-1`, `display-2`,
  `h2`, `h3`, `body-lg`, `body`, `small`. Tabular figures on every timing.
- Easing: `ease-arrive [0.16, 1, 0.3, 1]`, `ease-switch [0.65, 0, 0.35, 1]`. No springs.

## Layout

- Container: max 1440 px content, side margin `clamp(20px, 5vw, 88px)`. Grid: 4 / 8 / 12 columns
  at <640 / 640–1023 / ≥1024, 24 px gutter (16 px on phones).
- Section rhythm: headline spans 8–10 columns; body 5–6 columns, starting at column 1 or 7,
  alternating per section via a `bodyStart` prop on the section shell rather than ad-hoc classes.
- Full-bleed only: hero zebra plane, VMS sign, home gallery track, far curb.
- Section padding `clamp(72px, 12vw, 200px)`. Full-height hero uses `svh`.

## Motion

- Lamps and LED digits switch instantly (80 ms bloom max, none with reduced motion).
- One reveal per section block, stagger ≤ 6 children at ≤ 60 ms. Page H1s use the word-mask text
  reveal; the hero H1 uses a CSS keyframe line reveal so it never waits for hydration.
- Two GSAP set-pieces only: the six-phase pin (Home, ≥1024 px) and the home gallery track
  (≥1024 px). Both live behind `gsap.matchMedia` and are imported only by those components.
- Lenis drives wheel scrolling from Motion's frame loop; touch is native.
- Route changes use the zebra curtain; `template.tsx` only fades opacity.

## Revisions after checking against section 3

- First draft used "eyebrow" labels above each section heading (small caps "The problem").
  Removed: sections now open with the statement itself; the far-curb next link names the next page.
- First draft put the six phases in identical bordered cards on mobile. Replaced with stacked blocks
  separated by a solid table-style rule and a small signal glyph, so it reads as a sequence of
  states, not a card grid.
- First draft used `paint-worn` for footer text on curb. It fails contrast; added `curb-ink-soft`.
- First draft gave the Signal Lab controls filled accent buttons. Accent fills are forbidden;
  controls are outlined `paint` buttons, and the lit lamps carry all colour.

## Deviations from the brief (with reason)

- Tailwind loads via `@tailwindcss/turbopack` (what `create-next-app@16.5` generates and the bundled
  Next docs prescribe), not `@tailwindcss/postcss`.
- `next/image` `priority` is deprecated in Next 16; above-the-fold images use `preload`.
- `cacheComponents` / `partialPrefetching` from the scaffold are turned off: they keep previous
  routes mounted in a hidden `<Activity>`, which complicates GSAP pins and rAF loops, and an
  all-static site gains nothing from them.
- `@types/node` is `^22` (Vitest 5 peer requirement). Runtime Node stays ≥ 20.9.

## Implementation decisions made during the build

- Signal Lab inputs use `aria-disabled` (not `disabled`) during a crossing, so keyboard focus is not
  lost when the sequence starts; clicks are ignored and the running note is linked by `aria-describedby`.
- Signal Lab vehicle-green readout reads "3.2 s of 5 s"; while a request waits, the walk-time readout
  previews the walk the current score would give.
- Home gallery teaser: only the photo rail is pinned (heading and link scroll away). Teaser cards link to
  `/prototype` instead of opening the lightbox. The no-motion fallback is a static 3-up row.
- `RevealGroup` accepts `amount` (default 0.25); the Team lanes use `"some"` because on phones the block
  is taller than four screens and a quarter of it is never visible at once.
- `ImageReveal` triggers on an unclipped wrapper: Chrome's IntersectionObserver ignores a fully clipped
  target, so the reveal never fired when the clipped frame was the observed element.

## Open questions (none block the build)

- Supervisor name, Arduino B sensor pins, resistor values: hidden until confirmed.
- Firmware `.ino` files: not provided yet; the engine follows section 2.3.
- Photos: eight designed placeholders ship until real images are added.
