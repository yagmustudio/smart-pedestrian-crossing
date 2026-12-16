/** Motion curves from the design tokens. Traffic doesn't bounce: no springs, no overshoot. */
export const EASE = {
  /** Arrivals: reveals, curtains leaving, magnetic return. */
  arrive: [0.16, 1, 0.3, 1],
  /** State transitions: header hide/show, curtain covering. */
  switch: [0.65, 0, 0.35, 1],
} as const;

/** Stagger limits for revealed groups: at most 6 items, at most 60 ms apart. */
export const STAGGER_S = 0.06;
export const STAGGER_MAX_ITEMS = 6;
