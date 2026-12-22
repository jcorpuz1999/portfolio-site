import { addDays, dayKey, TODAY, visitorsByDay } from './data';

export const isSale = o => o.status !== 'cancelled' && o.status !== 'refunded';

export const RANGES = [
  { value: 7, label: 'Last 7 days' },
  { value: 30, label: 'Last 30 days' },
  { value: 90, label: 'Last 90 days' },
  { value: 365, label: 'Last 12 months' },
];

/* One row per day for the `days` days ending `offset` days before today. */
export function daily(orders, days, offset = 0) {
  const rows = [];
  const index = {};
  for (let i = days - 1; i >= 0; i--) {
    const date = addDays(TODAY, -(i + offset));
    const row = { date, key: dayKey(date), orders: 0, revenue: 0, visitors: visitorsByDay[dayKey(date)] || 0 };
    index[row.key] = row;
    rows.push(row);
  }
  for (const o of orders) {
    const row = index[o.day];
    if (row && isSale(o)) { row.orders += 1; row.revenue += o.total; }
  }
  for (const row of rows) row.conv = row.visitors ? row.orders / row.visitors : 0;
  return rows;
}

/* Collapse a daily series into weeks so long ranges stay readable. */
export function weekly(rows) {
  const out = [];
  for (let i = 0; i < rows.length; i += 7) {
    const chunk = rows.slice(i, i + 7);
    const sum = k => chunk.reduce((s, r) => s + r[k], 0);
    const visitors = sum('visitors');
    out.push({ date: chunk[0].date, key: chunk[0].key, orders: sum('orders'), revenue: sum('revenue'), visitors, conv: visitors ? sum('orders') / visitors : 0, span: chunk.length });
  }
  return out;
}

export const series = (orders, days, offset = 0) => {
  const rows = daily(orders, days, offset);
  return days > 90 ? weekly(rows) : rows;
};

const total = (rows, k) => rows.reduce((s, r) => s + r[k], 0);

export function kpis(orders, days) {
  const cur = daily(orders, days);
  const prev = daily(orders, days, days);
  const make = (label, value, before, curRows, key, format) => ({ label, value, before, rows: curRows, key, format, delta: before ? (value - before) / before : 0 });
  const rev = total(cur, 'revenue'), revP = total(prev, 'revenue');
  const ord = total(cur, 'orders'), ordP = total(prev, 'orders');
  const vis = total(cur, 'visitors'), visP = total(prev, 'visitors');
  return {
    revenue: make('Revenue', rev, revP, cur, 'revenue', 'peso'),
    orders: make('Orders', ord, ordP, cur, 'orders', 'num'),
    aov: make('Average order', ord ? rev / ord : 0, ordP ? revP / ordP : 0, cur.map(r => ({ ...r, aov: r.orders ? r.revenue / r.orders : 0 })), 'aov', 'peso'),
    conv: make('Conversion rate', vis ? ord / vis : 0, visP ? ordP / visP : 0, cur, 'conv', 'pct'),
    visitors: vis,
  };
}

export const inRange = (orders, days) => {
  const from = addDays(TODAY, -(days - 1)).getTime();
  return orders.filter(o => o.ts >= from);
};

export function statusCounts(orders) {
  const c = {};
  for (const o of orders) c[o.status] = (c[o.status] || 0) + 1;
  return c;
}

export function topProducts(orders, limit = 6) {
  const m = new Map();
  for (const o of orders) {
    if (!isSale(o)) continue;
    for (const l of o.lines) {
      const k = `${l.name}|${l.variant}`;
      const cur = m.get(k) || { id: l.productId, name: l.name, variant: l.variant, img: l.img, units: 0, revenue: 0 };
      cur.units += l.qty;
      cur.revenue += l.qty * l.price;
      m.set(k, cur);
    }
  }
  return [...m.values()].sort((a, b) => b.revenue - a.revenue).slice(0, limit);
}

export function topCities(orders, customers, limit = 6) {
  const city = Object.fromEntries(customers.map(c => [c.id, c.city]));
  const m = {};
  for (const o of orders) if (isSale(o)) m[city[o.customerId]] = (m[city[o.customerId]] || 0) + o.total;
  return Object.entries(m).map(([name, revenue]) => ({ name, revenue })).sort((a, b) => b.revenue - a.revenue).slice(0, limit);
}

/* Revenue per category over time, for the stacked area chart. */
export function categorySeries(orders, products, categories, days) {
  const cat = Object.fromEntries(products.map(p => [p.id, p.category]));
  const base = series([], days);
  const index = Object.fromEntries(base.map(r => [r.key, r]));
  const bucketOf = {};
  if (days > 90) {
    const rows = daily([], days);
    rows.forEach((r, i) => { bucketOf[r.key] = base[Math.floor(i / 7)].key; });
  }
  const rows = base.map(r => ({ date: r.date, key: r.key, ...Object.fromEntries(categories.map(c => [c, 0])) }));
  const at = Object.fromEntries(rows.map(r => [r.key, r]));
  for (const o of orders) {
    if (!isSale(o)) continue;
    const key = days > 90 ? bucketOf[o.day] : o.day;
    const row = at[key];
    if (!row || !index[key]) continue;
    for (const l of o.lines) row[cat[l.productId] || 'Home'] += l.qty * l.price;
  }
  return rows;
}

/* Orders by weekday (rows, Monday first) and hour (columns). */
export function heatmap(orders, days) {
  const grid = Array.from({ length: 7 }, () => Array(24).fill(0));
  const from = addDays(TODAY, -(days - 1)).getTime();
  for (const o of orders) {
    if (o.ts < from || !isSale(o)) continue;
    const d = new Date(o.ts);
    grid[(d.getDay() + 6) % 7][d.getHours()] += 1;
  }
  return grid;
}

/* Spend per month for one customer, last 12 months. */
export function monthlySpend(orders) {
  const months = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(TODAY.getFullYear(), TODAY.getMonth() - i, 1);
    months.push({ date: d, key: `${d.getFullYear()}-${d.getMonth()}`, value: 0 });
  }
  const at = Object.fromEntries(months.map(m => [m.key, m]));
  for (const o of orders) {
    if (!isSale(o)) continue;
    const d = new Date(o.ts);
    const m = at[`${d.getFullYear()}-${d.getMonth()}`];
    if (m) m.value += o.total;
  }
  return months;
}

export const TRAFFIC = [
  { name: 'Organic search', share: 0.31, orders: 0.28 },
  { name: 'Direct', share: 0.24, orders: 0.26 },
  { name: 'Social', share: 0.19, orders: 0.12 },
  { name: 'Paid ads', share: 0.12, orders: 0.12 },
  { name: 'Email', share: 0.08, orders: 0.16 },
  { name: 'Referral', share: 0.06, orders: 0.06 },
];

export function funnel(visitors, orders) {
  const checkout = orders * 1.65;
  const carts = checkout * 1.9;
  const views = Math.min(carts * 4.5, visitors * 0.62);
  return [
    { label: 'Visited the store', value: visitors },
    { label: 'Viewed a product', value: views },
    { label: 'Added to cart', value: carts },
    { label: 'Started checkout', value: checkout },
    { label: 'Placed an order', value: orders },
  ];
}

/* Per-customer totals and a simple segment, from the live order list. */
export function customerStats(orders, customers) {
  const m = Object.fromEntries(customers.map(c => [c.id, { orders: 0, spent: 0, last: 0 }]));
  for (const o of orders) {
    const s = m[o.customerId];
    if (!s) continue;
    s.orders += 1;
    if (isSale(o)) s.spent += o.total;
    if (o.ts > s.last) s.last = o.ts;
  }
  for (const s of Object.values(m)) {
    s.segment = s.orders >= 4 || s.spent >= 15000 ? 'VIP' : s.orders >= 2 ? 'Returning' : 'New';
  }
  return m;
}
