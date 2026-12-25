import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageSearch } from 'lucide-react';
import { useShop, useTitle } from '../hooks';
import { findOrder, timelineFor } from '../lib/orders';
import { formatRange } from '../lib/delivery';
import * as v from '../lib/validate';
import { Input } from '../atoms/Fields';
import Button from '../atoms/Button';
import { Skeleton, Spinner } from '../atoms/Spinner';
import FormField from '../molecules/FormField';
import OrderDetails from '../organisms/OrderDetails';
import OrderTimeline from '../organisms/OrderTimeline';

const SAMPLE = { order: 'ALN-10428', email: 'ana.reyes@example.com' };

export default function Track() {
  const shop = useShop();
  const [params] = useSearchParams();
  const [now] = useState(() => Date.now());
  const [form, setForm] = useState(() => ({ order: params.get('order') || '', email: params.get('email') || '' }));
  const [query, setQuery] = useState(() => (params.get('order') && params.get('email') ? { order: params.get('order'), email: params.get('email') } : null));
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  useTitle('Track an order');

  const order = useMemo(() => (query ? findOrder(query, shop.orders, now) : null), [query, shop.orders, now]);

  const look = (q, e) => {
    e?.preventDefault();
    const errs = {
      order: q.order.trim() ? '' : 'Enter the order number from your confirmation email.',
      email: v.email(q.email),
    };
    setErrors(Object.fromEntries(Object.entries(errs).filter(([, m]) => m)));
    if (errs.order || errs.email) return;
    setLoading(true);
    setQuery(null);
    timer.current = setTimeout(() => { setQuery(q); setLoading(false); }, 650);
  };

  const useSample = () => { setForm(SAMPLE); setErrors({}); look(SAMPLE); };

  return (
    <div className="s-wrap s-track">
      <header className="s-catalog__head"><h1 className="s-h1">Track an order</h1></header>
      <div className="s-track__grid">
        <form className="s-card-panel s-stack" onSubmit={e => look(form, e)} noValidate>
          <p className="s-muted">Enter the order number and the email you used at checkout.</p>
          <FormField label="Order number" error={errors.order}>
            {p => <Input {...p} placeholder="ALN-10428" value={form.order} onChange={e => setForm(f => ({ ...f, order: e.target.value }))} autoComplete="off" />}
          </FormField>
          <FormField label="Email" error={errors.email}>
            {p => <Input {...p} type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} autoComplete="email" />}
          </FormField>
          <Button type="submit" size="lg" full disabled={loading}>{loading ? <><Spinner /> Looking it up</> : 'Track order'}</Button>
          <p className="s-small s-muted">No order yet? <button type="button" className="s-link" onClick={useSample}>Try the sample order</button>.</p>
        </form>

        <div aria-live="polite">
          {loading && (
            <div className="s-card-panel s-stack" aria-label="Looking up your order">
              <Skeleton w="40%" h={26} /><Skeleton h={14} /><Skeleton w="80%" h={14} /><Skeleton h={14} /><Skeleton w="60%" h={14} />
            </div>
          )}
          {!loading && order && (
            <div className="s-stack">
              <section className="s-card-panel" aria-labelledby="tr-h">
                <h2 className="s-h3" id="tr-h">{order.id}</h2>
                <p className="s-muted s-track__eta">Expected {formatRange(order.range)}</p>
                <OrderTimeline steps={timelineFor(order)} />
              </section>
              <section className="s-card-panel"><h2 className="s-h3 s-card-panel__title">Order details</h2><OrderDetails order={order} /></section>
            </div>
          )}
          {!loading && !order && query && (
            <div className="s-card-panel s-stack" role="alert">
              <h2 className="s-h3">We could not find that order</h2>
              <p className="s-muted">Check the order number and email against your confirmation email. They need to match exactly what you used at checkout.</p>
              <div><Button variant="soft" onClick={useSample}>Try the sample order</Button></div>
            </div>
          )}
          {!loading && !query && (
            <div className="s-card-panel s-empty">
              <span className="s-empty__icon"><PackageSearch size={28} aria-hidden="true" /></span>
              <h2 className="s-h3">Your order status will show here</h2>
              <p className="s-muted">Orders you place in this demo can be tracked with the email you used.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
