import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useMedia, useShop } from '../hooks';
import Expand from '../../../components/Expand';
import { peso } from '../../admin/format';
import ProductImage from '../atoms/ProductImage';
import PromoForm from '../molecules/PromoForm';
import SummaryRows from '../molecules/SummaryRows';

/* The order at a glance, kept in view while paying. Collapses on phones. */
export default function OrderSummary({ method, shippingNote }) {
  const shop = useShop();
  const totals = shop.totals(method);
  const [open, setOpen] = useState(false);
  const small = useMedia('(max-width: 960px)');
  return (
    <aside className={`s-summary${open ? ' is-open' : ''}`} aria-label="Order summary">
      <button type="button" className="s-summary__toggle" aria-expanded={open} onClick={() => setOpen(o => !o)}>
        <span>{open ? 'Hide' : 'Show'} order summary <ChevronDown size={16} aria-hidden="true" /></span>
        <strong>{peso(totals.total)}</strong>
      </button>
      <Expand open={open || !small}>
      <div className="s-summary__body">
        <ul className="s-summary__items">
          {shop.items.map(i => (
            <li key={i.sku}>
              <span className="s-summary__thumb"><ProductImage img={i.img} alt="" size={160} /><span className="s-summary__qty" aria-label={`Quantity ${i.qty}`}>{i.qty}</span></span>
              <span><strong>{i.name}</strong><span className="s-small s-muted">{i.product.options ? i.variant.label : i.product.spec}</span></span>
              <span className="s-price s-price--sm">{peso(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <PromoForm />
        <SummaryRows totals={totals} promo={shop.promo} shippingNote={shippingNote} />
      </div>
      </Expand>
    </aside>
  );
}
