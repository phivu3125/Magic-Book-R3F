/**
 * General-purpose animation sequence utility.
 * Manages timed phases with smooth easing transitions.
 */

/** Easing functions for smooth transitions */
export const easings = {
  /** Smooth start (slow → fast) */
  easeInQuad: (t: number) => t * t,
  /** Smooth end (fast → slow) */
  easeOutQuad: (t: number) => t * (2 - t),
  /** Smooth start and end */
  easeInOutCubic: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  /** Smooth overshoot at end */
  easeOutBack: (t: number) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
  },
  /** Linear (no easing) */
  linear: (t: number) => t,
} as const;

export type EasingFunction = (t: number) => number;

/**
 * Clamp a value between 0 and 1, then apply easing.
 */
export function easedProgress(
  elapsed: number,
  duration: number,
  easing: EasingFunction = easings.easeOutQuad,
): number {
  const t = Math.min(Math.max(elapsed / duration, 0), 1);
  return easing(t);
}
