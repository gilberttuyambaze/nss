export const motionTokens = {
  durations: {
    fast: '200ms',
    normal: '400ms',
    slow: '700ms',
    verySlow: '1000ms',
  },
  easings: {
    standard: 'cubic-bezier(0.2, 0.0, 0.0, 1.0)',
    emphasized: 'cubic-bezier(0.05, 0.7, 0.1, 1.0)',
    spring: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
    smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
  stagger: {
    base: 80, // ms per item
    cards: 100,
  },
  scroll: {
    parallaxScrub: 0.45,
    revealThreshold: 0.12,
  },
} as const;

export type MotionTokens = typeof motionTokens;
