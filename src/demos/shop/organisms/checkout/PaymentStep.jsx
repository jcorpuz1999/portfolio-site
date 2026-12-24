import { Banknote, CreditCard, FlaskConical, Smartphone } from 'lucide-react';
import { Input } from '../../atoms/Fields';
import Button from '../../atoms/Button';
import FormField from '../../molecules/FormField';
import RadioCard from '../../molecules/RadioCard';
import * as v from '../../lib/validate';
import { COD_LIMIT } from '../../lib/pricing';
import { peso } from '../../../admin/format';

export default function PaymentStep({ form, set, show, blur, total, error, declined, onTestCard }) {
  const brand = v.cardBrand(form.cardNumber);
  const codBlocked = total > COD_LIMIT;
  return (
    <div className="s-stack">
      <div className="s-notice" role="note">
        <FlaskConical size={20} aria-hidden="true" />
        <div>
          <p><strong>This is a demo checkout.</strong> Please do not enter a real card. No payment is taken and nothing is stored.</p>
          <p className="s-small">Test card <code>4242 4242 4242 4242</code>, any future date, any 3 digits. <code>4000 0000 0000 0002</code> shows a declined card.</p>
          <Button variant="soft" size="sm" onClick={onTestCard}>Fill test card</Button>
        </div>
      </div>

      {declined && <p className="s-banner s-banner--bad" role="alert">Your bank declined this card. Try another card or a different way to pay.</p>}

      <div className="s-stack s-stack--tight" role="radiogroup" aria-label="Payment method">
        <RadioCard name="pay" value="card" checked={form.pay === 'card'} onChange={x => set('pay', x)} title={<><CreditCard size={18} aria-hidden="true" /> Credit or debit card</>} detail="Visa, Mastercard, Amex" />
        <RadioCard name="pay" value="gcash" checked={form.pay === 'gcash'} onChange={x => set('pay', x)} title={<><Smartphone size={18} aria-hidden="true" /> GCash</>} detail="You will approve the payment in a simulated window" />
        <RadioCard name="pay" value="maya" checked={form.pay === 'maya'} onChange={x => set('pay', x)} title={<><Smartphone size={18} aria-hidden="true" /> Maya</>} detail="You will approve the payment in a simulated window" />
        <RadioCard name="pay" value="cod" checked={form.pay === 'cod'} onChange={x => set('pay', x)} title={<><Banknote size={18} aria-hidden="true" /> Cash on delivery</>} detail={`Pay the courier. Orders up to ${peso(COD_LIMIT)}`} disabled={codBlocked} reason={`Orders over ${peso(COD_LIMIT)} cannot be paid in cash.`} />
      </div>
      {error && <p className="s-field__error" role="alert">{error}</p>}

      {form.pay === 'card' && (
        <div className="s-fieldgrid s-cardfields">
          <FormField label="Card number" className="is-wide" error={show('cardNumber')} adornment={brand}>
            {p => <Input {...p} inputMode="numeric" autoComplete="cc-number" placeholder="1234 5678 9012 3456" value={form.cardNumber} onChange={e => set('cardNumber', v.formatCard(e.target.value))} onBlur={() => blur('cardNumber')} />}
          </FormField>
          <FormField label="Name on card" className="is-wide" error={show('cardName')}>
            {p => <Input {...p} autoComplete="cc-name" value={form.cardName} onChange={e => set('cardName', e.target.value)} onBlur={() => blur('cardName')} />}
          </FormField>
          <FormField label="Expiry" error={show('expiry')}>
            {p => <Input {...p} inputMode="numeric" autoComplete="cc-exp" placeholder="MM / YY" value={form.expiry} onChange={e => set('expiry', v.formatExpiry(e.target.value))} onBlur={() => blur('expiry')} />}
          </FormField>
          <FormField label="Security code" error={show('cvc')}>
            {p => <Input {...p} inputMode="numeric" autoComplete="cc-csc" maxLength={4} placeholder="123" value={form.cvc} onChange={e => set('cvc', e.target.value.replace(/\D/g, ''))} onBlur={() => blur('cvc')} />}
          </FormField>
        </div>
      )}
    </div>
  );
}
