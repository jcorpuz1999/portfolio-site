/*
 * Motion rules for the shop, written down once so every screen agrees.
 * Short and eased: 150 ms for small feedback, 240 ms for things moving on
 * screen, 350 ms (ease out, fast first then slow) when a card or accordion opens,
 * 400 ms for the biggest moves. Buttons shrink to 95% when pressed and spring back
 * (see src/lib/press.js). The only bounce is that press spring, and checkout stays
 * almost still.
 */
import { reducedMotion } from './hooks';
import { EXPAND } from '../../lib/motion';

export const DUR = { fast: 0.15, base: 0.24, expand: EXPAND.duration, slow: 0.4 };
export const EASE = { out: [0.2, 0.8, 0.2, 1], expand: EXPAND.ease, in: [0.4, 0, 1, 1], inOut: [0.4, 0, 0.2, 1] };

/* A copy of the product photo travels to the cart icon, so the shopper sees where it went. */
export function flyToCart(fromEl, toEl, src) {
  if (!fromEl || !toEl || reducedMotion() || !fromEl.animate) { bump(toEl); return; }
  const a = fromEl.getBoundingClientRect();
  const b = toEl.getBoundingClientRect();
  const size = Math.min(a.width, 120);
  const clone = document.createElement('img');
  clone.src = src;
  clone.alt = '';
  Object.assign(clone.style, {
    position: 'fixed', left: `${a.left + a.width / 2 - size / 2}px`, top: `${a.top + a.height / 2 - size / 2}px`,
    width: `${size}px`, height: `${size}px`, borderRadius: '14px', objectFit: 'cover', zIndex: 2000,
    pointerEvents: 'none', boxShadow: '0 10px 30px rgba(8,30,32,.25)',
  });
  document.body.appendChild(clone);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const run = clone.animate([
    { transform: 'translate(0,0) scale(1)', opacity: 1 },
    { transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 70}px) scale(.55)`, opacity: 1, offset: 0.55 },
    { transform: `translate(${dx}px, ${dy}px) scale(.12)`, opacity: 0.25 },
  ], { duration: 560, easing: 'cubic-bezier(.4,0,.2,1)' });
  const done = () => { clone.remove(); bump(toEl); };
  run.onfinish = done;
  run.oncancel = done;
}

export function bump(el) {
  if (!el || !el.animate || reducedMotion()) return;
  el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)' });
}
