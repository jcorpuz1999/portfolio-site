import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { nodes, stops, scrollToId } from '../lib/stops';
import { NavIcon } from './Icons';
import './NodeNav.css';

function useScrollStops() {
  const [active, setActive] = useState(stops[0].id);
  const raw = useMotionValue(0);
  const fill = useSpring(raw, { stiffness: 160, damping: 28, restDelta: 0.0005 });

  useEffect(() => {
    let frame = 0;
    let tops = [];
    let max = 0;

    // Section positions are measured when the layout changes, not on every scroll frame.
    const measure = () => {
      tops = stops.map(s => {
        const el = document.getElementById(s.id);
        return el ? el.getBoundingClientRect().top + window.scrollY : 0;
      });
      max = document.documentElement.scrollHeight - window.innerHeight;
    };

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const points = tops.map(t => Math.min(t, max));

      let i = 0;
      while (i < points.length - 1 && y >= points[i + 1] - 1) i++;
      let value = stops[i].pos;
      if (i < points.length - 1) {
        const span = points[i + 1] - points[i];
        const t = span > 0 ? (y - points[i]) / span : 1;
        value += (stops[i + 1].pos - stops[i].pos) * Math.min(Math.max(t, 0), 1);
      }
      raw.set(value);

      const probe = y + window.innerHeight * 0.4;
      let current = 0;
      tops.forEach((top, k) => { if (top <= probe) current = k; });
      if (max > 0 && y >= max - 2) current = tops.length - 1;
      setActive(stops[current].id);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const remeasure = () => {
      measure();
      schedule();
    };

    remeasure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', remeasure);
    const observer = new ResizeObserver(remeasure);
    observer.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', remeasure);
      observer.disconnect();
    };
  }, [raw]);

  return { active, fill };
}

function Ring() {
  return (
    <motion.span
      className="nav__ring"
      layoutId="nav-ring"
      transition={{ type: 'spring', stiffness: 320, damping: 30 }}
      aria-hidden="true"
    />
  );
}

function go(event, id) {
  event.preventDefault();
  scrollToId(id);
}

export default function NodeNav() {
  const { active, fill } = useScrollStops();
  const activePos = stops.find(s => s.id === active).pos;

  return (
    <motion.nav className="nav" aria-label="Sections" layoutRoot>
      <motion.div className="nav__rail" style={{ '--p': fill }}>
        <span className="nav__line" aria-hidden="true" />
        <span className="nav__line nav__line--fill" aria-hidden="true" />

        {nodes.map((node, i) => {
          const pos = i / (nodes.length - 1);
          const isActive = active === node.id;
          const isParent = node.sub?.id === active;
          return (
            <a
              key={node.id}
              href={`#${node.id}`}
              onClick={e => go(e, node.id)}
              className="nav__node"
              data-state={isActive ? 'active' : isParent ? 'parent' : pos < activePos ? 'done' : 'idle'}
              style={{ '--at': pos }}
              aria-label={node.label}
              aria-current={isActive ? 'true' : undefined}
            >
              {isActive && <Ring />}
              <span className="nav__face"><NavIcon name={node.icon} /></span>
              <span className="nav__label" aria-hidden="true">{node.label}</span>
            </a>
          );
        })}

        {nodes.map((node, i) => node.sub && (
          <a
            key={node.sub.id}
            href={`#${node.sub.id}`}
            onClick={e => go(e, node.sub.id)}
            className="nav__dot"
            data-state={active === node.sub.id ? 'active' : (i + 0.5) / (nodes.length - 1) < activePos ? 'done' : 'idle'}
            style={{ '--at': (i + 0.5) / (nodes.length - 1) }}
            aria-label={node.sub.label}
            aria-current={active === node.sub.id ? 'true' : undefined}
          >
            {active === node.sub.id && <Ring />}
            <span className="nav__dot-face" />
            <span className="nav__label" aria-hidden="true">{node.sub.label}</span>
          </a>
        ))}
      </motion.div>
    </motion.nav>
  );
}
