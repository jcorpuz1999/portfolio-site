import { Minus, Plus } from 'lucide-react';
import RollingText from '../../../components/RollingText';

/* Plus and minus around a number. The minus stops at 1, the plus stops at what is in stock. */
export default function QuantityStepper({ value, onChange, max = 10, label = 'item', compact }) {
  return (
    <div className={`s-qty${compact ? ' s-qty--compact' : ''}`} role="group" aria-label={`Quantity of ${label}`}>
      <button type="button" aria-label={`Decrease quantity of ${label}`} disabled={value <= 1} onClick={() => onChange(value - 1)}>
        <Minus size={16} aria-hidden="true" />
      </button>
      <span className="s-qty__value" aria-live="polite"><RollingText value={String(value)} /></span>
      <button type="button" aria-label={`Increase quantity of ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)} title={value >= max ? `Only ${max} available per order` : undefined}>
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
