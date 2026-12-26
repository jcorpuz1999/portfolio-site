import { useEffect, useRef } from 'react';
import { ROLL, reducedMotion } from '../lib/motion';
import './RollingText.css';

/* Each digit lives on a strip of three 0-9 runs, resting in the middle one, so it can roll either way. */
const STRIP = Array.from({ length: 30 }, (_, i) => i % 10);
const isDigit = ch => ch >= '0' && ch <= '9';

function numeric(text) {
  const n = parseFloat(String(text).replace(/[^\d.-]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

/*
 * Shows a formatted number (like "₱45,000" or "3.4%"). When the text changes, every digit
 * that changed rolls through the numbers in between instead of jumping, and each digit starts
 * 100ms after the one to its right, like an odometer. Only transform animates.
 * Screen readers get the plain text.
 */
export default function RollingText({ value, className = '', onLoad = false }) {
  const text = String(value);
  const root = useRef(null);
  const previous = useRef(text);
  const intro = useRef(onLoad);

  useEffect(() => {
    /* With onLoad, the first run counts up from zero: every digit does a full turn first. */
    const first = intro.current;
    intro.current = false;
    const before = first ? text.replace(/\d/g, '0') : previous.current;
    previous.current = text;
    const el = root.current;
    if ((!first && before === text) || !el || reducedMotion()) return;

    const up = numeric(text) >= numeric(before);
    const was = [...before];
    const now = [...text];

    el.querySelectorAll('[data-slot]').forEach(slot => {
      const fromRight = Number(slot.dataset.slot);
      const oldCh = was[was.length - 1 - fromRight];
      const newCh = now[now.length - 1 - fromRight];
      if (oldCh === undefined || !isDigit(oldCh) || !isDigit(newCh) || (!first && oldCh === newCh)) return;

      const d0 = Number(oldCh);
      const d1 = Number(newCh);
      let steps = up ? (d1 - d0 + 10) % 10 : -((d0 - d1 + 10) % 10);
      if (first) steps = 10 + d1;
      const strip = slot.firstElementChild;
      const row = slot.offsetHeight;

      /* If this digit is already mid-roll, carry on from where it visibly is. */
      let from = -(10 + d0) * row;
      const busy = strip.getAnimations();
      if (busy.length) {
        from = new DOMMatrixReadOnly(getComputedStyle(strip).transform).m42;
        busy.forEach(a => a.cancel());
      }

      strip.animate(
        { transform: [`translateY(${from}px)`, `translateY(${-(10 + d0 + steps) * row}px)`] },
        {
          duration: first ? ROLL.durationMs * 2 : ROLL.durationMs,
          delay: fromRight * ROLL.staggerMs,
          easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
          fill: 'backwards',
        },
      );
    });
  }, [text]);

  const chars = [...text];

  return (
    <span ref={root} className={`roll ${className}`.trim()}>
      <span className="sr-only">{text}</span>
      <span className="roll__chars" aria-hidden="true">
        {chars.map((ch, i) => {
          const fromRight = chars.length - 1 - i;
          return isDigit(ch) ? (
            <span key={fromRight} className="roll__slot" data-slot={fromRight}>
              <span className="roll__strip" style={{ transform: `translateY(calc(${-(10 + Number(ch))} * var(--roll-h)))` }}>
                {STRIP.map((d, k) => <span key={k}>{d}</span>)}
              </span>
            </span>
          ) : (
            <span key={fromRight} className="roll__fixed">{ch}</span>
          );
        })}
      </span>
    </span>
  );
}
