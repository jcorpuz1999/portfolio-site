import { PRESS, reducedMotion } from './motion';

/*
 * Press feedback for every button on the site (portfolio, shop and admin):
 * the button shrinks to 95% while it is held, then springs back with a small overshoot.
 * It uses the independent `scale` property through the Web Animations API, so it never
 * fights with a hover lift or any other transform a button already has.
 */

const TARGET = 'button, [role="button"], a.btn, a.s-btn, a.a-btn, [data-press]';

/* A critically-timed spring, sampled into a CSS linear() easing so it runs off the main thread. */
function spring({ stiffness, damping }) {
  const w0 = Math.sqrt(stiffness);
  const zeta = damping / (2 * w0);
  const wd = w0 * Math.sqrt(1 - zeta * zeta);
  const x = t => 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t));
  const seconds = Math.log(500) / (zeta * w0);
  const steps = 40;
  const points = Array.from({ length: steps + 1 }, (_, i) => +x((i / steps) * seconds).toFixed(4));
  points[steps] = 1;
  const supported = typeof CSS !== 'undefined' && CSS.supports('animation-timing-function', 'linear(0, 1)');
  return supported
    ? { easing: `linear(${points.join(', ')})`, duration: Math.round(seconds * 1000) }
    : { easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', duration: 450 };
}

let installed = false;

export function installPress() {
  if (installed || typeof document === 'undefined' || !Element.prototype.animate) return;
  installed = true;

  const release = spring(PRESS);
  const running = new Map();   // element -> its current animation
  let held = null;

  const enabled = el => el && !el.disabled && el.getAttribute('aria-disabled') !== 'true' && el.dataset.press !== 'off';

  /* 95% for ordinary buttons. A very wide control would visibly lose a big strip, so it shrinks by at most 18px. */
  const scaleFor = el => {
    const r = el.getBoundingClientRect();
    return Math.max(PRESS.scale, 1 - 18 / Math.max(r.width, r.height, 1));
  };

  const current = el => {
    const v = parseFloat(getComputedStyle(el).scale);
    return Number.isFinite(v) ? v : 1;
  };

  const down = el => {
    if (reducedMotion() || !enabled(el) || held === el) return;
    const from = current(el);
    running.get(el)?.cancel();
    const a = el.animate({ scale: [from, scaleFor(el)] }, { duration: PRESS.downMs, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'forwards' });
    running.set(el, a);
    held = el;
  };

  const up = () => {
    const el = held;
    held = null;
    if (!el) return;
    const from = current(el);
    running.get(el)?.cancel();
    const a = el.animate({ scale: [from, 1] }, { duration: release.duration, easing: release.easing });
    running.set(el, a);
    a.onfinish = () => { if (running.get(el) === a) running.delete(el); };
  };

  const find = target => (target instanceof Element ? target.closest(TARGET) : null);

  document.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    down(find(e.target));
  }, true);
  document.addEventListener('pointerup', up, true);
  document.addEventListener('pointercancel', up, true);
  document.addEventListener('dragstart', up, true);
  window.addEventListener('blur', up);
  /* Dragging off the button before letting go cancels the press, like the browser does. */
  document.addEventListener('pointerout', e => {
    if (held && !held.contains(e.relatedTarget)) up();
  }, true);

  document.addEventListener('keydown', e => {
    if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
    const el = find(e.target);
    if (el && el === document.activeElement) down(el);
  }, true);
  document.addEventListener('keyup', e => {
    if (e.key === 'Enter' || e.key === ' ') up();
  }, true);
}
