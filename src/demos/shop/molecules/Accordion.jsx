import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { DUR, EASE } from '../motion';

function Item({ title, children, defaultOpen }) {
  const [open, setOpen] = useState(!!defaultOpen);
  const id = useId();
  return (
    <div className="s-acc__item">
      <h3>
        <button type="button" aria-expanded={open} aria-controls={`${id}-panel`} onClick={() => setOpen(o => !o)}>
          {title}
          <ChevronDown size={18} aria-hidden="true" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform var(--dur-expand) var(--ease-expand)' }} />
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-panel`}
            role="region"
            style={{ overflow: 'hidden' }}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1, transition: { duration: DUR.expand, ease: EASE.expand } }}
            exit={{ height: 0, opacity: 0, transition: { duration: DUR.expand, ease: EASE.expand } }}
          >
            <div className="s-acc__body">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Accordion({ items }) {
  return <div className="s-acc">{items.map((it, i) => <Item key={it.title} title={it.title} defaultOpen={i === 0}>{it.body}</Item>)}</div>;
}
