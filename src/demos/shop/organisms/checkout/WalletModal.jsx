import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useDialog } from '../../hooks';
import { DUR, EASE } from '../../motion';
import { peso } from '../../../admin/format';
import Button from '../../atoms/Button';
import { Spinner } from '../../atoms/Spinner';

function Box({ wallet, total, onApprove, onCancel }) {
  const ref = useDialog(onCancel);
  const [busy, setBusy] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const approve = () => { setBusy(true); timer.current = setTimeout(onApprove, 1100); };
  return (
    <>
      <motion.div className="s-scrim s-scrim--top" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: DUR.base } }} exit={{ opacity: 0, transition: { duration: DUR.fast } }} />
      <div className="s-modalwrap">
        <motion.div ref={ref} className="s-modal" role="dialog" aria-modal="true" aria-labelledby="wallet-h" tabIndex={-1}
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0, transition: { duration: DUR.base, ease: EASE.out } }} exit={{ opacity: 0, y: 8, transition: { duration: DUR.fast, ease: EASE.in } }}>
          <h2 className="s-h3" id="wallet-h">Approve payment in {wallet}</h2>
          <p className="s-muted">This window stands in for the {wallet} app. In a live shop you would confirm on your phone.</p>
          <p className="s-modal__amount"><span className="s-small s-muted">Amount</span><span className="s-price s-price--lg">{peso(total, 2)}</span></p>
          <div className="s-modal__actions">
            <Button size="lg" onClick={approve} disabled={busy} data-autofocus>{busy ? <><Spinner /> Approving</> : 'Approve payment'}</Button>
            <Button variant="ghost" onClick={onCancel} disabled={busy}>Cancel</Button>
          </div>
        </motion.div>
      </div>
    </>
  );
}

export default function WalletModal({ wallet, total, onApprove, onCancel }) {
  return <AnimatePresence>{wallet && <Box key="wallet" wallet={wallet} total={total} onApprove={onApprove} onCancel={onCancel} />}</AnimatePresence>;
}
