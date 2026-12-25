import { METHODS, deliveryRange, formatRange, isMetro } from '../../lib/delivery';
import { peso } from '../../../admin/format';
import { Textarea } from '../../atoms/Fields';
import FormField from '../../molecules/FormField';
import RadioCard from '../../molecules/RadioCard';

export default function DeliveryStep({ form, set, standardFee, now, error }) {
  const metro = isMetro(form.province, form.postal);
  return (
    <div className="s-stack">
      <div className="s-stack s-stack--tight" role="radiogroup" aria-label="Delivery method">
        {METHODS.map(m => {
          const range = formatRange(deliveryRange(m.id, now));
          const fee = m.id === 'standard' ? standardFee : m.fee;
          const blocked = m.metroOnly && !metro;
          return (
            <RadioCard
              key={m.id} name="delivery" value={m.id} checked={form.delivery === m.id} onChange={v => set('delivery', v)}
              title={m.label} detail={`${m.eta}, ${m.id === 'pickup' ? 'from ' : 'arrives '}${range}`}
              disabled={blocked} reason="Only offered in Metro Manila. Change your address to use it."
              aside={fee === 0 ? 'Free' : peso(fee)}
            >
              {m.id === 'pickup' && <span className="s-rcard__detail">Alon Goods studio, Quezon City. Bring your order number.</span>}
            </RadioCard>
          );
        })}
      </div>
      {error && <p className="s-field__error" role="alert">{error}</p>}
      <FormField label="Delivery notes" optional hint="Gate code, landmark, or a safe place to leave the parcel.">
        {p => <Textarea {...p} maxLength={200} value={form.notes} onChange={e => set('notes', e.target.value)} />}
      </FormField>
    </div>
  );
}
