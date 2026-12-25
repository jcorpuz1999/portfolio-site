import { peso } from '../../admin/format';
import AnimatedPrice from './AnimatedPrice';

export default function SummaryRows({ totals, promo, shippingNote, digits = 0 }) {
  return (
    <dl className="s-rows">
      <div><dt>Subtotal</dt><dd><AnimatedPrice value={totals.subtotal} digits={digits} /></dd></div>
      {totals.discount > 0 && <div className="is-good"><dt>Discount{promo ? ` (${promo})` : ''}</dt><dd>−{peso(totals.discount, digits)}</dd></div>}
      <div><dt>Shipping</dt><dd>{shippingNote || (totals.shipping === 0 ? 'Free' : peso(totals.shipping, digits))}</dd></div>
      <div className="s-rows__total"><dt>Total</dt><dd><AnimatedPrice value={totals.total} digits={digits} className="s-price--lg" /></dd></div>
      <p className="s-xs s-muted">Includes {peso(totals.vat, 2)} VAT</p>
    </dl>
  );
}
