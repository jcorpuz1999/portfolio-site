import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { useShop, useTitle } from '../hooks';
import { to } from '../paths';
import { peso } from '../../admin/format';
import { deliveryRange, formatRange, getMethod, isMetro } from '../lib/delivery';
import { cardBrand } from '../lib/validate';
import { DECLINE_CARD, EMPTY, REMEMBERED, SAMPLE, STEPS, STEP_FIELDS, TEST_CARD, fieldErrors, stepHasErrors } from '../checkoutForm';
import Button from '../atoms/Button';
import { Spinner } from '../atoms/Spinner';
import EmptyState from '../molecules/EmptyState';
import Stepper from '../molecules/Stepper';
import OrderSummary from '../organisms/OrderSummary';
import CheckoutSection from '../organisms/checkout/CheckoutSection';
import ContactStep from '../organisms/checkout/ContactStep';
import AddressStep from '../organisms/checkout/AddressStep';
import DeliveryStep from '../organisms/checkout/DeliveryStep';
import PaymentStep from '../organisms/checkout/PaymentStep';
import WalletModal from '../organisms/checkout/WalletModal';

const pick = (obj, keys) => Object.fromEntries(keys.filter(k => obj && obj[k] != null).map(k => [k, obj[k]]));
const digitsOf = s => (s || '').replace(/\D/g, '');
const focusHeading = i => requestAnimationFrame(() => document.getElementById(`cs-${i}-h`)?.focus());

export default function Checkout() {
  const shop = useShop();
  const nav = useNavigate();
  useTitle('Checkout');

  const [form, setForm] = useState(() => ({ ...EMPTY, ...pick(shop.draft, REMEMBERED) }));
  const [touched, setTouched] = useState({});
  const [step, setStep] = useState(0);
  const [now] = useState(() => new Date());
  const [placing, setPlacing] = useState(false);
  const [wallet, setWallet] = useState('');
  const [declined, setDeclined] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const method = form.delivery;
  const totals = shop.totals(method);
  const standardFee = shop.totals('standard').shipping;
  const errors = fieldErrors(form, { total: totals.total, now });
  const show = k => (touched[k] ? errors[k] || '' : '');
  const blur = k => setTouched(t => ({ ...t, [k]: true }));

  /* Express only works inside Metro Manila, so changing the address can reset it. */
  const set = (k, val) => setForm(f => {
    const next = { ...f, [k]: val };
    if (next.delivery === 'express' && !isMetro(next.province, next.postal)) next.delivery = 'standard';
    return next;
  });

  if (shop.items.length === 0 && !placing) {
    return (
      <div className="s-wrap s-section">
        <EmptyState icon={ShoppingBag} title="Your cart is empty" action={<Button to={to('/shop')} size="lg">Start shopping</Button>}>
          Add something to your cart first, then come back to check out.
        </EmptyState>
      </div>
    );
  }

  const markStep = i => setTouched(t => ({ ...t, ...Object.fromEntries(STEP_FIELDS[i].map(k => [k, true])) }));

  const next = e => {
    e?.preventDefault();
    markStep(step);
    if (stepHasErrors(step, errors)) {
      requestAnimationFrame(() => document.querySelector('.s-cs.is-current [aria-invalid="true"]')?.focus());
      return;
    }
    shop.saveDraft(pick(form, REMEMBERED));
    setDeclined(false);
    setStep(step + 1);
    focusHeading(step + 1);
  };

  const edit = i => { setStep(i); focusHeading(i); };

  const fillSample = () => { setForm(f => ({ ...f, ...SAMPLE })); setTouched({}); };
  const fillCard = () => { setForm(f => ({ ...f, pay: 'card', ...TEST_CARD })); setTouched(t => ({ ...t, cardNumber: false, cardName: false, expiry: false, cvc: false })); };

  const finish = () => {
    const d = digitsOf(form.cardNumber);
    const payment = form.pay === 'card' ? { method: 'Card', brand: cardBrand(form.cardNumber) || 'Card', last4: d.slice(-4) }
      : form.pay === 'gcash' ? { method: 'GCash' } : form.pay === 'maya' ? { method: 'Maya' } : { method: 'Cash on delivery' };
    const order = shop.placeOrder({
      customer: { name: form.name.trim(), email: form.email.trim(), phone: form.phone },
      address: { line1: form.line1.trim(), line2: form.line2.trim(), city: form.city.trim(), province: form.province, postal: form.postal },
      delivery: method, payment, range: deliveryRange(method, new Date()),
    });
    nav(to(`/order/${order.id}`), { replace: true });
  };

  const place = () => {
    const bad = [0, 1, 2, 3].find(i => stepHasErrors(i, errors));
    if (bad != null) { setTouched(Object.fromEntries(Object.keys(errors).map(k => [k, true]))); edit(bad); return; }
    setDeclined(false);
    setPlacing(true);
    if (form.pay === 'gcash' || form.pay === 'maya') { setWallet(form.pay === 'gcash' ? 'GCash' : 'Maya'); return; }
    timer.current = setTimeout(() => {
      if (form.pay === 'card' && digitsOf(form.cardNumber) === DECLINE_CARD) { setPlacing(false); setDeclined(true); edit(3); return; }
      finish();
    }, 1400);
  };

  const cancelWallet = () => { setWallet(''); setPlacing(false); };

  const range = formatRange(deliveryRange(method, now));
  const m = getMethod(method);
  const payLine = form.pay === 'card' ? `${cardBrand(form.cardNumber) || 'Card'} ending ${digitsOf(form.cardNumber).slice(-4)}` : { gcash: 'GCash', maya: 'Maya', cod: 'Cash on delivery' }[form.pay];
  const shipNote = totals.shipping === 0 ? 'Free' : undefined;

  return (
    <div className="s-wrap s-checkout">
      <header className="s-checkout__head">
        <h1 className="s-h1">Checkout</h1>
        <Stepper steps={STEPS} current={step} onGo={edit} />
        <p className="s-small s-muted">Just exploring? <button type="button" className="s-link" onClick={fillSample}>Use sample details</button> to skip the typing.</p>
      </header>

      <div className="s-checkout__grid">
        <div className="s-checkout__steps">
          <CheckoutSection index={0} current={step} title="Contact" onEdit={() => edit(0)} summary={<p>{form.name}<br />{form.email} · {form.phone}</p>}>
            <form onSubmit={next} noValidate className="s-stack">
              <ContactStep form={form} set={set} show={show} blur={blur} />
              <div><Button type="submit" size="lg">Continue to address</Button></div>
            </form>
          </CheckoutSection>

          <CheckoutSection index={1} current={step} title="Shipping address" onEdit={() => edit(1)} summary={<p>{form.line1}{form.line2 ? `, ${form.line2}` : ''}<br />{form.city}, {form.province} {form.postal}</p>}>
            <form onSubmit={next} noValidate className="s-stack">
              <AddressStep form={form} set={set} show={show} blur={blur} />
              <div><Button type="submit" size="lg">Continue to delivery</Button></div>
            </form>
          </CheckoutSection>

          <CheckoutSection index={2} current={step} title="Delivery" onEdit={() => edit(2)} summary={<p>{m.label}, {range}<br />{totals.shipping === 0 ? 'Free' : peso(totals.shipping)}</p>}>
            <form onSubmit={next} noValidate className="s-stack">
              <DeliveryStep form={form} set={set} standardFee={standardFee} now={now} error={errors.delivery} />
              <div><Button type="submit" size="lg">Continue to payment</Button></div>
            </form>
          </CheckoutSection>

          <CheckoutSection index={3} current={step} title="Payment" onEdit={() => edit(3)} summary={<p>{payLine}</p>}>
            <form onSubmit={next} noValidate className="s-stack">
              <PaymentStep form={form} set={set} show={show} blur={blur} total={totals.total} error={errors.pay} declined={declined} onTestCard={fillCard} />
              <div><Button type="submit" size="lg">Review order</Button></div>
            </form>
          </CheckoutSection>

          <CheckoutSection index={4} current={step} title="Review and place order" onEdit={() => edit(4)} summary={null}>
            <div className="s-stack">
              <p>Your order should arrive <strong>{range}</strong>. We will email {form.email.trim()} when it ships.</p>
              <p className="s-small s-muted">This is a demo, so placing the order only adds it to the store admin demo. Nothing is charged or shipped.</p>
              <Button size="lg" full onClick={place} disabled={placing} aria-live="polite">
                {placing ? <><Spinner /> Placing your order</> : `Place order, ${peso(totals.total, 2)}`}
              </Button>
              <p className="s-xs s-muted s-center">By placing this order you agree to the <Link to={to('/help/returns')} className="s-link">returns policy</Link>.</p>
            </div>
          </CheckoutSection>
        </div>

        <div className="s-checkout__side"><OrderSummary method={method} shippingNote={shipNote} /></div>
      </div>

      <WalletModal wallet={wallet} total={totals.total} onApprove={finish} onCancel={cancelWallet} />
    </div>
  );
}
