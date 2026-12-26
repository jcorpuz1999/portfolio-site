import { CHANNELS, PAYMENTS } from './data';

/*
 * Pull to refresh on this demo store brings in a few made-up orders, as if they had just come in,
 * so the numbers on the dashboard have something to count. No real data is read or sent.
 * `round` goes up by one each time, so the same pull gives the same kind of orders.
 */
export function newDemoOrders(state, round) {
  const stocked = state.products.filter(p => p.stock > 0);
  if (!stocked.length || !state.customers.length) return [];
  const count = 1 + (round % 3);
  const at = Date.now();
  return Array.from({ length: count }, (_, i) => {
    const k = round * 3 + i;
    const customer = state.customers[(k * 7 + 3) % state.customers.length];
    const first = stocked[(k * 5) % stocked.length];
    const second = stocked[(k * 5 + 11) % stocked.length];
    const lines = [{ productId: first.id, qty: 1 + (k % 2) }];
    if (k % 2 === 0 && second.id !== first.id) lines.push({ productId: second.id, qty: 1 });
    return {
      customerId: customer.id,
      lines,
      channel: CHANNELS[k % CHANNELS.length],
      payment: PAYMENTS[(k + 1) % PAYMENTS.length],
      code: '',
      at: at + i,
    };
  });
}
