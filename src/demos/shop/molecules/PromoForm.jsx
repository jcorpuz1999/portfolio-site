import { useState } from 'react';
import { Tag, X } from 'lucide-react';
import { useShop } from '../hooks';
import { couponLabel } from '../lib/pricing';
import { Input } from '../atoms/Fields';
import Button from '../atoms/Button';

export default function PromoForm() {
  const shop = useShop();
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  const submit = e => {
    e.preventDefault();
    const r = shop.applyPromo(value);
    if (r.ok) { setValue(''); setError(''); } else setError(r.message);
  };

  if (shop.promo) {
    return (
      <div className="s-promo-on">
        <Tag size={16} aria-hidden="true" />
        <span><strong>{shop.promo}</strong> applied, {couponLabel(shop.promo)}</span>
        <button type="button" aria-label={`Remove code ${shop.promo}`} onClick={shop.clearPromo}><X size={15} aria-hidden="true" /></button>
      </div>
    );
  }
  return (
    <form className="s-promo" onSubmit={submit} noValidate>
      <label htmlFor="promo-code" className="s-vh">Discount code</label>
      <div className="s-promo__row">
        <Input id="promo-code" value={value} onChange={e => { setValue(e.target.value); setError(''); }} placeholder="Discount code" autoComplete="off" aria-invalid={error ? 'true' : undefined} aria-describedby={error ? 'promo-err' : undefined} />
        <Button type="submit" variant="soft">Apply</Button>
      </div>
      {error && <p id="promo-err" className="s-field__error" role="alert">{error}</p>}
    </form>
  );
}
