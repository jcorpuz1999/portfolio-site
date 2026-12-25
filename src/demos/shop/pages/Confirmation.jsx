import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Mail, PackageSearch, Store } from 'lucide-react';
import { useShop, useTitle } from '../hooks';
import { to } from '../paths';
import { peso } from '../../admin/format';
import { sampleOrder, timelineFor } from '../lib/orders';
import { formatRange } from '../lib/delivery';
import Button from '../atoms/Button';
import OrderDetails from '../organisms/OrderDetails';
import OrderTimeline from '../organisms/OrderTimeline';
import NotFound from './NotFound';

function Tick() {
  return (
    <svg className="s-tick" viewBox="0 0 64 64" aria-hidden="true">
      <circle className="s-tick__ring" cx="32" cy="32" r="29" />
      <path className="s-tick__mark" d="M19 33.5 28 42l17-19" />
    </svg>
  );
}

export default function Confirmation() {
  const { id } = useParams();
  const shop = useShop();
  const [now] = useState(() => Date.now());
  const order = shop.orders.find(o => o.id === id) || (id === 'ALN-10428' ? sampleOrder(now) : null);
  useTitle(order ? `Order ${order.id}` : 'Order');
  if (!order) return <NotFound what="order" />;

  const first = order.customer.name.split(' ')[0];
  const cod = order.payment.method === 'Cash on delivery';
  const trackTo = `${to('/track')}?order=${order.id}&email=${encodeURIComponent(order.customer.email)}`;

  return (
    <div className="s-wrap s-confirm">
      <header className="s-confirm__head">
        <Tick />
        <div>
          <h1 className="s-h1">Thank you, {first}. Your order is in.</h1>
          <p className="s-lead">Order <strong>{order.id}</strong>. {order.sample ? 'This is the sample order.' : `A receipt is on its way to ${order.customer.email}.`} It should arrive {formatRange(order.range)}.</p>
          {cod && <p className="s-banner s-banner--warn">Please have {peso(order.totals.total, 2)} ready for the courier.</p>}
        </div>
      </header>

      <div className="s-confirm__grid">
        <section className="s-card-panel" aria-labelledby="od-h">
          <h2 className="s-h3" id="od-h">Order details</h2>
          <OrderDetails order={order} />
        </section>
        <div className="s-stack">
          <section className="s-card-panel" aria-labelledby="st-h">
            <h2 className="s-h3" id="st-h">What happens next</h2>
            <OrderTimeline steps={timelineFor(order)} />
          </section>
          <section className="s-card-panel s-demo-links" aria-labelledby="dm-h">
            <h2 className="s-h3" id="dm-h">See the rest of the demo</h2>
            <p className="s-small s-muted">This order is real inside the demo. It is now in the store admin, and the first link shows the email this order would send.</p>
            <ul>
              <li><Link to="/projects/email"><Mail size={18} aria-hidden="true" /><span><strong>Confirmation email</strong><span className="s-small s-muted">The email this order would send</span></span><ArrowRight size={16} aria-hidden="true" /></Link></li>
              <li><Link to={`/projects/admin/orders/${order.id}`}><Store size={18} aria-hidden="true" /><span><strong>Open it in the store admin</strong><span className="s-small s-muted">Move it from new to shipped</span></span><ArrowRight size={16} aria-hidden="true" /></Link></li>
              <li><Link to={trackTo}><PackageSearch size={18} aria-hidden="true" /><span><strong>Track this order</strong><span className="s-small s-muted">Look it up the way a customer would</span></span><ArrowRight size={16} aria-hidden="true" /></Link></li>
            </ul>
          </section>
          <Button to={to('/shop')} variant="secondary" size="lg">Continue shopping</Button>
        </div>
      </div>
    </div>
  );
}
