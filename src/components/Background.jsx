import { useEffect, useRef } from 'react';
import './Background.css';

/*
 * A faint dot grid with "signals" travelling along it, echoing the
 * node-and-line navigation. Dots light up around the cursor.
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

      for (let gx = 0; gx * GAP < w; gx++) {
        for (let gy = first; gy * GAP - off < h + GAP; gy++) {
          const x = gx * GAP + GAP / 2;
          const y = gy * GAP - off;
          const near = Math.max(0, 1 - Math.hypot(x - mouse.x, y - mouse.y) / 190);
          const k = near * near;
          ctx.fillStyle = `rgba(${rgb},${0.13 + k * 0.6})`;
          ctx.beginPath();
          ctx.arc(x, y, 1.15 + k * 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (reduce.matches) return;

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

    const loop = now => {
      // The first frame's timestamp can be a hair older than `last`, so keep dt at 0 or more.
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
      last = now;
      draw(dt);
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      if (reduce.matches) { draw(0); return; }
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = w < 768 ? 4 : 9;
      signals = Array.from({ length: count }, () => {
        const s = spawn();
        s.t = Math.random() * s.path.length;
        return s;
      });
      start();
    };

    const readColor = () => {
      rgb = getComputedStyle(root).getPropertyValue('--signal').trim() || rgb;
      if (reduce.matches) draw(0);
    };

    const move = e => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const leave = () => { mouse.x = -9999; mouse.y = -9999; };
    const scroll = () => { if (reduce.matches) draw(0); };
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

  return <canvas ref={ref} className="background" aria-hidden="true" />;
}
