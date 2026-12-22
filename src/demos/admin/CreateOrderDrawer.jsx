import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { Button, Drawer, Field, IconButton } from './ui';
import { useStore } from './useStore';
import { CHANNELS, COUPONS, PAYMENTS, priceOrder } from './data';
import { peso, productLabel } from './format';
import { to } from './paths';

const blank = () => ({ productId: '', qty: 1 });

export default function CreateOrderDrawer({ preselect, onClose }) {
  const { state, act, toast } = useStore();
  const navigate = useNavigate();
  const initial = state.customers.find(c => c.id === preselect);

  const [mode, setMode] = useState('existing');
  const [query, setQuery] = useState(initial ? initial.name : '');
  const [customerId, setCustomerId] = useState(initial ? initial.id : '');
  const [fresh, setFresh] = useState({ name: '', email: '', city: 'Quezon City' });
  const [lines, setLines] = useState([blank()]);
  const [payment, setPayment] = useState('Card');
  const [channel, setChannel] = useState('Website');
  const [code, setCode] = useState('');
  const [errors, setErrors] = useState({});

  const active = state.products.filter(p => p.status === 'active');
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || (customerId && state.customers.find(c => c.id === customerId)?.name.toLowerCase() === q)) return [];
    return state.customers.filter(c => c.name.toLowerCase().includes(q) || c.email.includes(q)).slice(0, 5);
  }, [query, customerId, state.customers]);

  const priced = lines
    .filter(l => l.productId)
    .map(l => {
      const p = state.products.find(x => x.id === l.productId);
      return { productId: p.id, price: p.price, qty: l.qty };
    });
  const money = priceOrder(priced, code);

  const setLine = (i, patch) => setLines(ls => ls.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));

  const submit = () => {
    const next = {};
    if (mode === 'existing' && !customerId) next.customer = 'Choose a customer from the list.';
    if (mode === 'new') {
      if (!fresh.name.trim()) next.name = 'Enter a name.';
      if (!/^\S+@\S+\.\S+$/.test(fresh.email)) next.email = 'Enter a valid email address.';
    }
    if (!priced.length) next.items = 'Add at least one product.';
    if (priced.some(l => !(l.qty >= 1))) next.items = 'Quantities must be 1 or more.';
    setErrors(next);
    if (Object.keys(next).length) return;

    const no = Math.max(...state.orders.map(o => o.no)) + 1;
    act('order/create', {
      customerId: mode === 'existing' ? customerId : null,
      customer: mode === 'new' ? fresh : null,
      lines: priced.map(l => ({ productId: l.productId, qty: Number(l.qty) })),
      payment, channel, code,
    });
    toast(`Order ALN-${no} created`, { to: to(`/orders/ALN-${no}`), linkLabel: 'View order' });
    onClose();
    navigate(to('/orders'));
  };

  return (
    <Drawer
      title="Create order"
      subtitle="Add an order taken by phone or chat."
      onClose={onClose}
      footer={
        <>
          <span className="a-modal__total">Total <strong>{peso(money.total)}</strong></span>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={submit}>Create order</Button>
        </>
      }
    >
      <div className="a-form">
        <fieldset className="a-fieldset">
          <legend className="a-label">Customer</legend>
          <div className="a-seg" role="group" aria-label="Customer type">
            <button type="button" aria-pressed={mode === 'existing'} onClick={() => setMode('existing')}>Existing</button>
            <button type="button" aria-pressed={mode === 'new'} onClick={() => setMode('new')}>New customer</button>
          </div>

          {mode === 'existing' ? (
            <div className="a-field">
              <input
                className="a-input"
                placeholder="Search by name or email"
                aria-label="Search customers"
                value={query}
                data-autofocus
                onChange={e => { setQuery(e.target.value); setCustomerId(''); }}
              />
              {matches.length > 0 && (
                <ul className="a-picklist">
                  {matches.map(c => (
                    <li key={c.id}>
                      <button type="button" onClick={() => { setCustomerId(c.id); setQuery(c.name); }}>
                        <strong>{c.name}</strong><span>{c.email}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {customerId && <p className="a-hint">Selected: {state.customers.find(c => c.id === customerId)?.email}</p>}
              {errors.customer && <p className="a-error">{errors.customer}</p>}
            </div>
          ) : (
            <div className="a-grid2">
              <Field label="Name" error={errors.name}>{(id, aria) => <input id={id} {...aria} className="a-input" value={fresh.name} onChange={e => setFresh({ ...fresh, name: e.target.value })} />}</Field>
              <Field label="Email" error={errors.email}>{(id, aria) => <input id={id} {...aria} type="email" className="a-input" value={fresh.email} onChange={e => setFresh({ ...fresh, email: e.target.value })} />}</Field>
              <Field label="City">{id => <input id={id} className="a-input" value={fresh.city} onChange={e => setFresh({ ...fresh, city: e.target.value })} />}</Field>
            </div>
          )}
        </fieldset>

        <fieldset className="a-fieldset">
          <legend className="a-label">Items</legend>
          {lines.map((l, i) => (
            <div className="a-lineedit" key={i}>
              <select className="a-select" aria-label={`Product ${i + 1}`} value={l.productId} onChange={e => setLine(i, { productId: e.target.value })}>
                <option value="">Choose a product</option>
                {active.map(p => <option key={p.id} value={p.id}>{productLabel(p)} ({peso(p.price)})</option>)}
              </select>
              <input className="a-input a-input--qty" type="number" min="1" aria-label={`Quantity ${i + 1}`} value={l.qty} onChange={e => setLine(i, { qty: Math.max(0, Number(e.target.value)) })} />
              <IconButton label={`Remove item ${i + 1}`} icon={Trash2} disabled={lines.length === 1} onClick={() => setLines(ls => ls.filter((_, idx) => idx !== i))} />
            </div>
          ))}
          {errors.items && <p className="a-error">{errors.items}</p>}
          <Button size="sm" icon={Plus} onClick={() => setLines(ls => [...ls, blank()])}>Add item</Button>
        </fieldset>

        <div className="a-grid2">
          <Field label="Payment">{id => <select id={id} className="a-select" value={payment} onChange={e => setPayment(e.target.value)}>{PAYMENTS.map(p => <option key={p}>{p}</option>)}</select>}</Field>
          <Field label="Channel">{id => <select id={id} className="a-select" value={channel} onChange={e => setChannel(e.target.value)}>{CHANNELS.map(p => <option key={p}>{p}</option>)}</select>}</Field>
          <Field label="Coupon" hint="Optional">
            {id => (
              <select id={id} className="a-select" value={code} onChange={e => setCode(e.target.value)}>
                <option value="">None</option>
                {Object.keys(COUPONS).map(c => <option key={c}>{c}</option>)}
              </select>
            )}
          </Field>
        </div>

        <dl className="a-totals">
          <div><dt>Subtotal</dt><dd>{peso(money.subtotal)}</dd></div>
          <div><dt>Discount</dt><dd>{money.discount ? `−${peso(money.discount)}` : peso(0)}</dd></div>
          <div><dt>Delivery</dt><dd>{money.shipping ? peso(money.shipping) : 'Free'}</dd></div>
          <div className="a-totals__sum"><dt>Total</dt><dd>{peso(money.total)}</dd></div>
        </dl>
      </div>
    </Drawer>
  );
}
