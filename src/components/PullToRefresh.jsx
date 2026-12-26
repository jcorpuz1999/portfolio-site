import { useEffect, useRef, useState } from 'react';
import SuccessIcon from './SuccessIcon';
import { PULL, TICK, pullResist } from '../lib/motion';
import { PTR_EVENT, setRefreshBusy } from '../lib/ptr';
import { useMobileView } from '../lib/useMobileView';
import './PullToRefresh.css';

/*
 * Pull to refresh, for the mobile view only (phone width). Wider screens use a Refresh button
 * that calls triggerRefresh() from lib/ptr.js, and gets the same spinner and tick from this chip.
 *
 * Drag down while the page is at the top. The chip follows your finger, the arrow turns over when
 * you have pulled far enough, and letting go starts `onRefresh`. A spinner shows while it works, then
 * the success icon draws (circle, then tick, 470ms), `onDone` runs, and the chip eases away.
 *
 * It only takes over a gesture that clearly starts at the top, goes down and is mostly vertical.
 * Sideways swipes, scrolling a list inside the page, dialogs and sliders are left alone.
 */
const STATUS = {
  idle: '',
  pulling: '',
  ready: 'Release to refresh',
  refreshing: 'Refreshing',
  done: 'Updated',
};

export default function PullToRefresh({ onRefresh, onDone, doneText = 'Updated', className = '', style }) {
  const root = useRef(null);
  const [phase, setPhase] = useState('idle');
  const phaseRef = useRef('idle');
  const mobile = useMobileView();
  const mobileRef = useRef(mobile);
  const refreshRef = useRef(onRefresh);
  const doneRef = useRef(onDone);

  useEffect(() => {
    mobileRef.current = mobile;
    refreshRef.current = onRefresh;
    doneRef.current = onDone;
  });

  useEffect(() => {
    const el = root.current;
    if (!el) return undefined;
    const timers = new Set();
    const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
    const go = next => {
      phaseRef.current = next;
      setPhase(next);
      setRefreshBusy(next === 'refreshing' || next === 'done');
    };
    const place = (y, dragging) => {
      el.dataset.dragging = dragging ? 'true' : 'false';
      el.style.setProperty('--ptr-y', `${y}px`);
      el.style.setProperty('--ptr-p', String(Math.min(1, y / PULL.threshold)));
    };
    const retract = () => { place(0, false); go('idle'); };

    const run = async () => {
      if (phaseRef.current === 'refreshing' || phaseRef.current === 'done') return;
      go('refreshing');
      place(PULL.hold, false);
      const t0 = performance.now();
      try { await refreshRef.current?.(); } catch { /* the page decides how to show an error */ }
      const wait = Math.max(0, PULL.minSpinMs - (performance.now() - t0));
      later(() => {
        go('done');
        later(() => {
          doneRef.current?.();
          retract();
        }, TICK.totalMs + PULL.afterTickMs);
      }, wait);
    };

    // ---- gesture -------------------------------------------------------------------------
    const g = { mode: 'off', x0: 0, y0: 0 };    // off | maybe | pulling

    const canStart = target => {
      if (!mobileRef.current || phaseRef.current !== 'idle') return false;
      if ((window.scrollY || document.scrollingElement?.scrollTop || 0) > 0) return false;
      if (!(target instanceof Element)) return false;
      if (target.closest('[aria-modal="true"], dialog, [data-no-pull], input[type="range"], textarea')) return false;
      if (getComputedStyle(document.body).overflow === 'hidden') return false;
      for (let n = target; n && n !== document.body; n = n.parentElement) {
        const o = getComputedStyle(n).overflowY;
        if ((o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight && n.scrollTop > 0) return false;
      }
      return true;
    };

    const start = e => {
      if (e.touches.length !== 1 || !canStart(e.target)) { g.mode = 'off'; return; }
      g.mode = 'maybe';
      g.x0 = e.touches[0].clientX;
      g.y0 = e.touches[0].clientY;
    };

    const move = e => {
      if (g.mode === 'off') return;
      if (e.touches.length !== 1) { if (g.mode === 'pulling') retract(); g.mode = 'off'; return; }
      const t = e.touches[0];
      const dy = t.clientY - g.y0;
      const dx = t.clientX - g.x0;
      if (g.mode === 'maybe') {
        if ((Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) || dy < -6) { g.mode = 'off'; return; }
        if (dy <= PULL.slop) return;
        if ((window.scrollY || 0) > 0) { g.mode = 'off'; return; }
        g.mode = 'pulling';
        go('pulling');
      }
      if (e.cancelable) e.preventDefault();
      const y = pullResist(Math.max(0, dy - PULL.slop));
      place(y, true);
      const armed = y >= PULL.threshold;
      if (armed !== (phaseRef.current === 'ready')) go(armed ? 'ready' : 'pulling');
    };

    const end = () => {
      const was = g.mode;
      g.mode = 'off';
      if (was !== 'pulling') return;
      if (phaseRef.current === 'ready') run(); else retract();
    };

    const cancel = () => {
      const was = g.mode;
      g.mode = 'off';
      if (was === 'pulling') retract();
    };

    const trigger = () => { if (phaseRef.current === 'idle') run(); };

    document.addEventListener('touchstart', start, { passive: true });
    document.addEventListener('touchmove', move, { passive: false });
    document.addEventListener('touchend', end);
    document.addEventListener('touchcancel', cancel);
    window.addEventListener(PTR_EVENT, trigger);

    return () => {
      document.removeEventListener('touchstart', start);
      document.removeEventListener('touchmove', move);
      document.removeEventListener('touchend', end);
      document.removeEventListener('touchcancel', cancel);
      window.removeEventListener(PTR_EVENT, trigger);
      timers.forEach(clearTimeout);
      setRefreshBusy(false);
    };
  }, []);

  // In the mobile view, stop the browser's own pull-to-refresh and glow so only this one shows.
  useEffect(() => {
    if (!mobile) return undefined;
    const root = document.documentElement;
    const before = root.style.overscrollBehaviorY;
    root.style.overscrollBehaviorY = 'contain';
    return () => { root.style.overscrollBehaviorY = before; };
  }, [mobile]);

  const label = phase === 'done' ? doneText : STATUS[phase];

  return (
    <>
      <div
        ref={root}
        className={`ptr ${className}`.trim()}
        data-phase={phase}
        data-dragging="false"
        style={{ '--ptr-y': '0px', '--ptr-p': 0, ...style }}
        aria-hidden="true"
      >
        <div className="ptr__chip">
          {(phase === 'idle' || phase === 'pulling' || phase === 'ready') && (
            <svg className="ptr__arrow" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" focusable="false">
              <path d="M12 4v15M6 13l6 6 6-6" />
            </svg>
          )}
          {phase === 'refreshing' && (
            <svg className="ptr__spin" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" focusable="false">
              <path d="M12 3a9 9 0 1 0 9 9" />
            </svg>
          )}
          {phase === 'done' && <SuccessIcon size={26} />}
        </div>
      </div>
      <p className="sr-only" role="status" aria-live="polite">{label}</p>
    </>
  );
}
