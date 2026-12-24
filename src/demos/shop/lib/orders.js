/* Turning orders into things a shopper can read: the sample order, lookups, and the tracking steps. */
import { SAMPLE_ORDER, getVariant } from '../data';
import { totalsFor } from './pricing';
import { deliveryRange, formatRange, getMethod } from './delivery';
import { fmtDateTime } from '../../admin/format';

export function sampleOrder(now) {
  const at = now - SAMPLE_ORDER.minutesAgo * 60000;
  const lines = SAMPLE_ORDER.lines.map(l => {
    const { product, variant } = getVariant(l.sku);
    return { sku: l.sku, name: product.name, variant: product.options ? variant.label : product.spec, img: variant.img, price: variant.price, qty: l.qty };
  });
  return {
    id: SAMPLE_ORDER.id,
    at,
    customer: { name: SAMPLE_ORDER.name, email: SAMPLE_ORDER.email, phone: '0917 123 4567' },
    address: SAMPLE_ORDER.address,
    delivery: SAMPLE_ORDER.delivery,
    range: deliveryRange(SAMPLE_ORDER.delivery, new Date(at)),
    payment: SAMPLE_ORDER.payment,
    code: SAMPLE_ORDER.code,
    lines,
    totals: totalsFor(lines, SAMPLE_ORDER.code, SAMPLE_ORDER.delivery),
    sample: true,
  };
}

/** Finds an order by number and email. "10429" and "aln-10429" both work. */
export function findOrder({ order, email }, sessionOrders, now) {
  const raw = (order || '').trim().toUpperCase();
  const id = /^\d+$/.test(raw) ? `ALN-${raw}` : raw;
  const mail = (email || '').trim().toLowerCase();
  const all = [...sessionOrders, sampleOrder(now)];
  return all.find(o => o.id === id && o.customer.email.toLowerCase() === mail) || null;
}

export function timelineFor(order) {
  const m = getMethod(order.delivery);
  const pay = order.payment.method === 'Cash on delivery'
    ? { label: 'Pay on delivery', detail: 'Cash, paid to the courier when your order arrives.' }
    : { label: 'Payment confirmed', detail: `${order.payment.method}${order.payment.last4 ? ` ending ${order.payment.last4}` : ''}` };
  return [
    { label: 'Order placed', detail: fmtDateTime(new Date(order.at)), state: 'done' },
    { ...pay, state: 'done' },
    { label: 'Packing', detail: 'We pick, wrap and label it within one business day.', state: 'current' },
    { label: order.delivery === 'pickup' ? 'Ready for pickup' : 'Shipped', detail: order.delivery === 'pickup' ? 'We will email you when it is ready.' : 'Handed to the courier, with a tracking number by email.', state: 'todo' },
    { label: order.delivery === 'pickup' ? 'Picked up' : 'Delivered', detail: `${m.eta}: ${formatRange(order.range)}`, state: 'todo' },
  ];
}

export const paymentText = p => (p.method === 'Card' ? `${p.brand || 'Card'} ending ${p.last4}` : p.method);
