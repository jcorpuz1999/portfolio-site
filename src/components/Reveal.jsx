import { motion } from 'framer-motion';

const ease = [0.22, 1, 0.36, 1];

/* Staggers its <Reveal.Item> children in when the group scrolls into view. */
export function Reveal({ children, className, amount = 0.2 }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.09 } } }}
    >
      {children}
    </motion.div>
  );
}

export function RevealItem({ children, className, from = 'below' }) {
  const hidden = from === 'left'
    ? { opacity: 0, x: -36 }
    : { opacity: 0, y: 34, scale: 0.97 };
  return (
    <motion.div
      className={className}
      variants={{
        hidden,
        show: { opacity: 1, x: 0, y: 0, scale: 1, transition: { duration: 0.65, ease } },
      }}
    >
      {children}
    </motion.div>
  );
}
