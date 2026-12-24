import { PartyPopper, Truck } from 'lucide-react';
import { peso } from '../../admin/format';
import { FREE_SHIPPING_AT } from '../lib/pricing';

export default function FreeShippingMeter({ toFree, pickup }) {
  const done = toFree <= 0;
  const pct = Math.min(100, ((FREE_SHIPPING_AT - toFree) / FREE_SHIPPING_AT) * 100);
  if (pickup) return null;
  return (
    <div className={`s-meter${done ? ' is-done' : ''}`}>
      <p className="s-small">
        {done ? <PartyPopper size={16} aria-hidden="true" /> : <Truck size={16} aria-hidden="true" />}
        {done ? 'You have free standard shipping.' : <>Add <strong>{peso(toFree)}</strong> more for free standard shipping.</>}
      </p>
      <div className="s-meter__bar" role="progressbar" aria-valuemin={0} aria-valuemax={FREE_SHIPPING_AT} aria-valuenow={Math.round(FREE_SHIPPING_AT - toFree)} aria-label="Progress to free shipping">
        <span style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
