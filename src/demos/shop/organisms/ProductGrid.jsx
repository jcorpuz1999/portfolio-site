import { AnimatePresence, motion } from 'framer-motion';
import { DUR, EASE } from '../motion';
import ProductCard from './ProductCard';

/*
 * Only the cards that change move. Cards that stay slide to their new place,
 * new ones fade in, and removed ones fade out, so a filter feels like a
 * small rearrangement instead of a page reload.
 */
export default function ProductGrid({ products, columns }) {
  return (
    <ul className={`s-grid${columns ? ` s-grid--${columns}` : ''}`}>
      <AnimatePresence mode="popLayout" initial>
        {products.map((p, i) => (
          <motion.li
            key={p.slug}
            layout="position"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0, transition: { duration: DUR.slow, ease: EASE.out, delay: Math.min(i, 8) * 0.03 } }}
            exit={{ opacity: 0, scale: 0.97, transition: { duration: DUR.fast, ease: EASE.in } }}
            transition={{ layout: { duration: DUR.base, ease: EASE.inOut } }}
          >
            <ProductCard product={p} eager={i < 4} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
