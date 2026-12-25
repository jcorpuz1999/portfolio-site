import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useDialog } from '../hooks';
import { DUR, EASE } from '../motion';
import Button from '../atoms/Button';
import FilterPanel from './FilterPanel';

function Sheet({ value, onChange, onClose, resultCount, onClear }) {
  const ref = useDialog(onClose);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);
  return (
    <>
      <motion.div className="s-scrim" onClick={onClose} aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: DUR.base } }} exit={{ opacity: 0, transition: { duration: DUR.fast } }} />
      <motion.div ref={ref} className="s-sheet" role="dialog" aria-modal="true" aria-label="Filter products" tabIndex={-1}
        initial={{ y: '100%' }} animate={{ y: 0, transition: { duration: 0.28, ease: EASE.out } }} exit={{ y: '100%', transition: { duration: 0.2, ease: EASE.in } }}>
        <div className="s-drawer__head">
          <h2 className="s-h3">Filters</h2>
          <button type="button" className="s-iconbtn" aria-label="Close filters" onClick={onClose} data-autofocus><X size={22} aria-hidden="true" /></button>
        </div>
        <div className="s-sheet__body"><FilterPanel value={value} onChange={onChange} idPrefix="m" /></div>
        <div className="s-sheet__foot">
          <Button variant="ghost" onClick={onClear}>Clear all</Button>
          <Button onClick={onClose} size="lg" full>Show {resultCount} {resultCount === 1 ? 'product' : 'products'}</Button>
        </div>
      </motion.div>
    </>
  );
}

export default function FilterSheet({ open, ...props }) {
  return <AnimatePresence>{open && <Sheet key="sheet" {...props} />}</AnimatePresence>;
}
