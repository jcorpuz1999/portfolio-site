import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { experience } from '../data/portfolio';
import { PAGE_SIZE } from '../lib/stops';
import { Reveal, RevealItem } from './Reveal';
import './Experience.css';

function Lightbox({ project, index, onIndex, onClose }) {
  const closeRef = useRef(null);
  const count = project.images.length;

  useEffect(() => {
    const previous = document.activeElement;
    closeRef.current?.focus();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      previous?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onIndex((index + 1) % count);
      if (e.key === 'ArrowLeft') onIndex((index - 1 + count) % count);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, count, onIndex, onClose]);

  const step = delta => e => {
    e.stopPropagation();
    onIndex((index + delta + count) % count);
  };

  return (
    <motion.div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.name} screenshots`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.img
        key={index}
        src={project.images[index]}
        alt={`${project.name} screenshot ${index + 1}`}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25 }}
        onClick={e => e.stopPropagation()}
      />
      <div className="lightbox__bar" onClick={e => e.stopPropagation()}>
        <button type="button" onClick={step(-1)} aria-label="Previous screenshot">‹</button>
        <span>{index + 1} of {count}</span>
        <button type="button" onClick={step(1)} aria-label="Next screenshot">›</button>
        <button type="button" ref={closeRef} onClick={onClose} className="lightbox__close">Close</button>
      </div>
    </motion.div>
  );
}

function Timeline({ projects, onOpen }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 75%'] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });

  return (
    <div ref={ref} className="timeline">
      <span className="timeline__line" aria-hidden="true" />
      <motion.span className="timeline__line timeline__line--fill" style={{ scaleY }} aria-hidden="true" />
      {projects.map(project => (
        <Reveal key={project.name} className="timeline__item" amount={0.3}>
          <span className="timeline__dot" aria-hidden="true" />
          <RevealItem from="left">
            <div className="timeline__head">
              <h3>{project.name}</h3>
              {project.duration && <span>{project.duration}</span>}
            </div>
            <div className="panel timeline__body">
              <p>{project.description}</p>
              {project.images?.length > 0 && (
                <div className="timeline__shots">
                  {project.images.map((src, i) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => onOpen(project, i)}
                      aria-label={`Open ${project.name} screenshot ${i + 1}`}
                    >
                      <img src={src} alt="" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </RevealItem>
        </Reveal>
      ))}
    </div>
  );
}

export default function Experience() {
  const [open, setOpen] = useState(null);
  const onOpen = useCallback((project, index) => setOpen({ project, index }), []);
  const onClose = useCallback(() => setOpen(null), []);
  const onIndex = useCallback(index => setOpen(o => o && { ...o, index }), []);

  const first = experience.projects.slice(0, PAGE_SIZE.experience);
  const rest = experience.projects.slice(PAGE_SIZE.experience);

  return (
    <>
      <section id="experience" className="page experience">
        <div className="page__inner">
          <h2 className="page__title">Experience</h2>
          <div className="experience__company">
            <h3>{experience.company}</h3>
            <p>
              <span>{experience.role}</span>
              <span>{experience.duration}</span>
            </p>
          </div>
          <Timeline projects={first} onOpen={onOpen} />
        </div>
      </section>

      {rest.length > 0 && (
        <section id="experience-more" className="page experience">
          <div className="page__inner">
            <h2 className="page__title">Experience, continued</h2>
            <Timeline projects={rest} onOpen={onOpen} />
          </div>
        </section>
      )}

      {createPortal(
        <AnimatePresence>
          {open && <Lightbox {...open} onIndex={onIndex} onClose={onClose} />}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
