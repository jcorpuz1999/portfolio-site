import { peso } from '../../admin/format';
import { getMethod, formatRange } from '../lib/delivery';
import { paymentText } from '../lib/orders';
import ProductImage from '../atoms/ProductImage';
import SummaryRows from '../molecules/SummaryRows';

/* What was ordered, where it goes and how it was paid. Shared by the confirmation and tracking pages. */
export default function OrderDetails({ order }) {
  const a = order.address;
  const m = getMethod(order.delivery);
  return (
    <div className="s-od">
      <ul className="s-summary__items">
        {order.lines.map(l => (
          <li key={l.sku}>
            <span className="s-summary__thumb"><ProductImage img={l.img} alt="" size={160} /><span className="s-summary__qty" aria-label={`Quantity ${l.qty}`}>{l.qty}</span></span>
            <span><strong>{l.name}</strong><span className="s-small s-muted">{l.variant}</span></span>
            <span className="s-price s-price--sm">{peso(l.price * l.qty)}</span>
          </li>
        ))}
      </ul>
      <SummaryRows totals={order.totals} promo={order.code} />
      <dl className="s-od__facts">
        <div><dt>{order.delivery === 'pickup' ? 'Pick up at' : 'Ship to'}</dt><dd>{order.delivery === 'pickup' ? <>Alon Goods studio<br />Quezon City</> : <>{order.customer.name}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ''}<br />{a.city}, {a.province} {a.postal}</>}</dd></div>
        <div><dt>Delivery</dt><dd>{m.label}<br /><span className="s-muted">{formatRange(order.range)}</span></dd></div>
        <div><dt>Payment</dt><dd>{paymentText(order.payment)}</dd></div>
        <div><dt>Contact</dt><dd>{order.customer.email}<br />{order.customer.phone}</dd></div>
      </dl>
    </div>
  );
}
