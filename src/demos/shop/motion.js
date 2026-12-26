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

/*
 * A copy of the product photo jumps up and drops into the cart icon. `onArrive` runs when it
 * lands, so the cart number changes at the moment the shopper sees the item go in.
 * X moves steadily while Y rises and then falls, which makes the path an arc.
 */
export const FLY_MS = 750;

export function flyToCart(fromEl, toEl, src, onArrive) {
  if (!fromEl || !toEl || reducedMotion() || !fromEl.animate) { onArrive?.(); bump(toEl); return; }
  const a = fromEl.getBoundingClientRect();
  const b = toEl.getBoundingClientRect();
  const size = Math.max(56, Math.min(a.width, 112));
  const x = a.left + a.width / 2;
  const y = a.top + a.height / 2;
  const dx = b.left + b.width / 2 - x;
  const dy = b.top + b.height / 2 - y;
  /* The top of the jump: above both ends, but never off the screen. */
  const peak = Math.max(Math.min(dy, 0) - 90, 8 + size * 0.3 - y);

  const track = document.createElement('div');
  track.className = 's-fly';
  Object.assign(track.style, {
    position: 'fixed', left: `${x - size / 2}px`, top: `${y - size / 2}px`,
    width: `${size}px`, height: `${size}px`, zIndex: 2000, pointerEvents: 'none',
  });
  const img = document.createElement('img');
  img.src = src;
  img.alt = '';
  Object.assign(img.style, {
    width: '100%', height: '100%', borderRadius: '16px', objectFit: 'cover',
    boxShadow: '0 12px 32px rgba(8,30,32,.3)',
  });
  track.appendChild(img);
  document.body.appendChild(track);

  const across = track.animate(
    [{ transform: 'translateX(0)' }, { transform: `translateX(${dx}px)` }],
    { duration: FLY_MS, easing: 'cubic-bezier(.35,0,.65,1)', fill: 'forwards' },
  );
  img.animate([
    { transform: 'translateY(0) scale(1)', easing: 'cubic-bezier(.2,.7,.4,1)' },
    { transform: `translateY(${peak}px) scale(.8)`, offset: 0.5, easing: 'cubic-bezier(.6,0,.9,.6)' },
    { transform: `translateY(${dy}px) scale(.18)` },
  ], { duration: FLY_MS, fill: 'forwards' });

  let landed = false;
  const land = () => {
    if (landed) return;
    landed = true;
    track.remove();
    onArrive?.();
    bump(toEl);
  };
  across.onfinish = land;
  across.oncancel = land;
  /* A background tab can hold animations back; the item must still reach the cart. */
  setTimeout(land, FLY_MS + 250);
}

export function bump(el) {
  if (!el || !el.animate || reducedMotion()) return;
  el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(.94)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
}
