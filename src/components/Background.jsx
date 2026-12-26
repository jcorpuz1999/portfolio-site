import { useEffect, useRef } from 'react';
import { FPS } from '../lib/motion';
import './Background.css';

/*
 * A faint dot grid with "signals" travelling along it, echoing the
 * node-and-line navigation. Dots light up around the cursor.
 *
 * Frame-rate targets (see FPS in lib/motion.js): 60 fps is normal, 120 fps is the best case
 * (it simply follows the display, every step is scaled by the frame time), and 25 fps is the
 * floor. The canvas times its own frames. If it cannot keep near 60 for two windows in a row
 * it switches to a lighter version (fewer signals, 1x resolution, no cursor glow). If the
 * light version still cannot hold 25 fps it stops animating and keeps the still dot grid, so
 * the page itself never stutters because of the background.
 */

const GAP = 48;
const TAIL = 4.5;
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];

export default function Background() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const root = document.documentElement;
    const mouse = { x: -9999, y: -9999 };
    let w = 0, h = 0, raf = 0, last = 0;
    let rgb = '225,220,201';
    let signals = [];
    let level = 0;            // 0 full, 1 light, 2 still
    let frames = 0, spent = 0, lastNow = 0;
    const still = () => reduce.matches || level === 2;

    const offset = () => window.scrollY * 0.12;

    const spawn = () => {
      let x = Math.floor(Math.random() * (w / GAP));
      let y = Math.floor((offset() + Math.random() * h) / GAP);
      let d = Math.floor(Math.random() * 4);
      const path = [[x, y]];
      const steps = 10 + Math.floor(Math.random() * 14);
      for (let i = 0; i < steps; i++) {
        if (Math.random() < 0.3) d = (d + (Math.random() < 0.5 ? 1 : 3)) % 4;
        x += DIRS[d][0];
        y += DIRS[d][1];
        path.push([x, y]);
      }
      return { path, t: 0, speed: 2.2 + Math.random() * 2.3 };
    };

    const at = (path, t) => {
      const i = Math.min(Math.floor(t), path.length - 2);
      const f = t - i;
      const [ax, ay] = path[i];
      const [bx, by] = path[i + 1];
      return [(ax + (bx - ax) * f) * GAP + GAP / 2, (ay + (by - ay) * f) * GAP - offset()];
    };

    const draw = dt => {
      ctx.clearRect(0, 0, w, h);
      const off = offset();
      const first = Math.floor(off / GAP);
      const glow = [];

      // Every resting dot looks the same, so they go in one path and one fill (cheap enough
      // for 120 fps). Only dots near the cursor are drawn one by one.
      ctx.fillStyle = `rgba(${rgb},0.13)`;
      ctx.beginPath();
      for (let gx = 0; gx * GAP < w; gx++) {
        for (let gy = first; gy * GAP - off < h + GAP; gy++) {
          const x = gx * GAP + GAP / 2;
          const y = gy * GAP - off;
          const near = level > 0 ? 0 : Math.max(0, 1 - Math.hypot(x - mouse.x, y - mouse.y) / 190);
          if (near > 0) { glow.push(x, y, near * near); continue; }
          ctx.moveTo(x + 1.15, y);
          ctx.arc(x, y, 1.15, 0, Math.PI * 2);
        }
      }
      ctx.fill();
      for (let i = 0; i < glow.length; i += 3) {
        const k = glow[i + 2];
        ctx.fillStyle = `rgba(${rgb},${0.13 + k * 0.6})`;
        ctx.beginPath();
        ctx.arc(glow[i], glow[i + 1], 1.15 + k * 2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (still()) return;

      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';
      signals = signals.map(s => {
        s.t += s.speed * dt;
        const end = s.path.length - 1;
        if (s.t - TAIL >= end) return spawn();

        const head = Math.min(s.t, end);
        const tail = Math.max(0, s.t - TAIL);
        let prev = at(s.path, tail);
        for (let u = tail; u < head;) {
          const next = Math.min(head, Math.floor(u * 4 + 1) / 4);
          const p = at(s.path, next);
          const a = 0.5 * (1 - (s.t - next) / TAIL);
          ctx.strokeStyle = `rgba(${rgb},${Math.max(0, a)})`;
          ctx.beginPath();
          ctx.moveTo(prev[0], prev[1]);
          ctx.lineTo(p[0], p[1]);
          ctx.stroke();
          prev = p;
          u = next;
        }
        if (s.t < end) {
          const [hx, hy] = at(s.path, head);
          ctx.fillStyle = `rgba(${rgb},0.75)`;
          ctx.beginPath();
          ctx.arc(hx, hy, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
        return s;
      });
    };

    const GOOD_FPS = FPS.normal * 0.8;   // under this the page is not at its normal 60
    const WINDOW = 45;                    // frames per measurement...
    const WINDOW_MS = 1500;               // ...or this long, so a very slow screen is judged quickly too
    const STRIKES = 2;                    // bad windows in a row before stepping down
    let strikes = 0;

    const watch = now => {
      const delta = now - lastNow;
      lastNow = now;
      // Skip the first frame, and any gap caused by a hidden tab or a resize.
      if (delta <= 0 || delta > 250) { frames = 0; spent = 0; return; }
      frames += 1;
      spent += delta;
      if (frames < WINDOW && spent < WINDOW_MS) return;
      const fps = 1000 / (spent / frames);
      frames = 0;
      spent = 0;
      if (level === 2) return;
      const limit = level === 0 ? GOOD_FPS : FPS.min;
      if (fps >= limit) { strikes = 0; return; }
      strikes += 1;
      if (strikes < STRIKES) return;
      strikes = 0;
      if (level === 0) {
        level = 1;
        canvas.dataset.quality = 'light';
        resize();
      } else {
        level = 2;
        canvas.dataset.quality = 'still';
        cancelAnimationFrame(raf);
        draw(0);
      }
    };

    const loop = now => {
      // The first frame's timestamp can be a hair older than `last`, so keep dt at 0 or more.
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
      last = now;
      draw(dt);
      // Queue the next frame first: watch() may cancel it (still) or replace it (light).
      raf = requestAnimationFrame(loop);
      watch(now);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      if (still()) { draw(0); return; }
      last = performance.now();
      lastNow = last;
      frames = 0;
      spent = 0;
      raf = requestAnimationFrame(loop);
    };

    const resize = () => {
      const dpr = level > 0 ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = level > 0 ? 3 : w < 768 ? 4 : 9;
      signals = Array.from({ length: count }, () => {
        const s = spawn();
        s.t = Math.random() * s.path.length;
        return s;
      });
      start();
    };

    const readColor = () => {
      rgb = getComputedStyle(root).getPropertyValue('--signal').trim() || rgb;
      if (still()) draw(0);
    };

    const move = e => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const leave = () => { mouse.x = -9999; mouse.y = -9999; };
    const scroll = () => { if (still()) draw(0); };
    const visibility = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else start();
    };

    const themeObserver = new MutationObserver(readColor);
    themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    readColor();
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('pointermove', move, { passive: true });
    root.addEventListener('pointerleave', leave);
    document.addEventListener('visibilitychange', visibility);
    reduce.addEventListener('change', start);

    return () => {
      cancelAnimationFrame(raf);
      themeObserver.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('pointermove', move);
      root.removeEventListener('pointerleave', leave);
      document.removeEventListener('visibilitychange', visibility);
      reduce.removeEventListener('change', start);
    };
  }, []);

  return <canvas ref={ref} className="background" data-quality="full" aria-hidden="true" />;
}
