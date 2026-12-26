import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import './Lightbox.css';

/* Full-screen screenshot viewer. Esc closes it, arrow keys move, focus returns to where it came from. */
export default function Lightbox({ title, images, index, onIndex, onClose }) {
  const closeRef = useRef(null);
  const count = images.length;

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
      if (e.key === 'Tab') {
        /* keep Tab inside the dialog */
        const items = [...document.querySelectorAll('.lightbox button')];
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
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
      aria-label={`${title} screenshots`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.img
        key={index}
        src={images[index]}
        alt={`${title} screenshot ${index + 1} of ${count}`}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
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
