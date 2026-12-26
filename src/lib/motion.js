/*
 * Motion rules, written once. The CSS twins of these numbers are the --dur-* and --ease-*
 * tokens in styles/tokens.css, so keep the two in step.
 */

/* Frame rate: the floor, the normal target, and the best case on fast screens. */
export const FPS = { min: 25, normal: 60, best: 120 };

/* Press: scale to 95%, then spring back with a small overshoot. */
export const PRESS = { scale: 0.95, downMs: 90, stiffness: 600, damping: 20 };

/* Expand: 350ms, ease-out (fast first, then slow). */
export const EXPAND = { duration: 0.35, ease: [0.16, 1, 0.3, 1] };

/* Success icon: circle first, then the tick, 470ms in all. */
export const TICK = { totalMs: 470, circleMs: 250 };

/* Changed numbers: every digit rolls, each one starting 100ms after the one to its right. */
export const ROLL = { staggerMs: 100, durationMs: 650 };

/*
 * Pull to refresh: drag down from the top of the page. The pull gets heavier the further it goes,
 * crossing `threshold` arms the refresh, and the chip rests at `hold` while it works.
 * Letting go early eases back up in 350ms (the same ease-out as every expand).
 */
export const PULL = { threshold: 64, hold: 72, max: 140, slop: 8, minSpinMs: 600, afterTickMs: 250 };

/** Finger travel in px to chip travel in px: close to 1:1 at first, then it tightens toward `max`. */
export const pullResist = dy => PULL.max * (1 - Math.exp(-dy / (PULL.max * 1.45)));

export function reducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
