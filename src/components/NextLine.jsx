import { motion } from 'framer-motion';
import { scrollToId } from '../lib/stops';

/* The "line to next scroll" from the wireframe. */
export default function NextLine({ to, label, up = false }) {
  return (
    <motion.button
      type="button"
      className={`next-line${up ? ' next-line--up' : ''}`}
      onClick={() => scrollToId(to)}
      aria-label={label}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true }}
    >
      <motion.span
        className="next-line__dot"
        aria-hidden="true"
        variants={{ hidden: { scale: 0 }, show: { scale: 1 } }}
        transition={{ delay: 0.9, type: 'spring', stiffness: 300, damping: 18 }}
      />
      <motion.span
        className="next-line__track"
        aria-hidden="true"
        variants={{ hidden: { scaleY: 0 }, show: { scaleY: 1 } }}
        transition={{ delay: 1, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="next-line__signal" />
      </motion.span>
    </motion.button>
  );
}
