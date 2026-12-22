/*
 * Sample data for the demo store. Everything is generated from a fixed seed,
 * relative to today's date, so the numbers look the same on every visit and
 * every page (dashboard, orders, customers, analytics) agrees with the others.
 * None of the names, emails or addresses are real.
 */

const imageUrls = import.meta.glob('../../assets/demos/products/*.svg', { eager: true, query: '?url', import: 'default' });
export const productImage = key => imageUrls[`../../assets/demos/products/${key}.svg`];

const DAY = 864e5;

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pad = n => String(n).padStart(2, '0');
export const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const startOfDay = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());

export const NOW = Date.now();
export const TODAY = startOfDay(new Date(NOW));
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/* ---------- Catalogue ---------- */

export const CATEGORIES = ['Tableware', 'Textiles', 'Candles', 'Home'];

const catalogue = [
  ['mug-sage', 'Stoneware mug set', 'Sage glaze, set of 2', 'Tableware', 1290, 'MUG-SAG', 10, 41, 'Hand-glazed stoneware mugs. Dishwasher safe, 300 ml each.'],
  ['mug-clay', 'Stoneware mug set', 'Clay glaze, set of 2', 'Tableware', 1290, 'MUG-CLY', 6, 28, 'The same mugs in a warm clay glaze.'],
  ['throw-oat', 'Linen throw blanket', 'Oat, 130 × 170 cm', 'Textiles', 2450, 'THR-OAT', 7, 17, 'Stonewashed linen that softens with every wash.'],
  ['throw-ink', 'Linen throw blanket', 'Ink, 130 × 170 cm', 'Textiles', 2450, 'THR-INK', 4, 9, 'Deep ink blue linen throw with a fringed edge.'],
  ['napkins-sage', 'Linen napkins', 'Sage, set of 4', 'Textiles', 780, 'NAP-SAG', 8, 63, 'Four generous napkins, hemmed by hand.'],
  ['candle-pandan', 'Soy candle, Pandan & Rain', '220 g jar', 'Candles', 680, 'CND-PAN', 12, 54, 'Green, grassy and a little sweet. About 45 hours of burn time.'],
  ['candle-cedar', 'Soy candle, Cedar & Smoke', '220 g jar', 'Candles', 680, 'CND-CED', 9, 37, 'Warm woods with a thread of smoke. About 45 hours of burn time.'],
  ['candle-calamansi', 'Soy candle, Calamansi & Mint', '220 g jar', 'Candles', 680, 'CND-CAL', 8, 6, 'Bright citrus with cool mint. About 45 hours of burn time.'],
  ['planter-slate', 'Ceramic planter', 'Slate, 16 cm', 'Home', 890, 'PLN-SLT', 6, 22, 'A glazed planter with a drainage hole and saucer.'],
  ['planter-sand', 'Ceramic planter', 'Sand, 16 cm', 'Home', 890, 'PLN-SND', 5, 14, 'The same planter in a soft sand glaze.'],
  ['basket-natural', 'Seagrass basket', 'Natural', 'Home', 1150, 'BSK-NAT', 6, 31, 'Woven seagrass with sturdy handles. Good for throws or laundry.'],
  ['basket-charcoal', 'Seagrass basket', 'Charcoal', 'Home', 1150, 'BSK-CHA', 3, 0, 'Charcoal-dyed seagrass. Coming back in stock soon.'],
];

export const seedProducts = () => catalogue.map(([img, name, variant, category, price, sku, , stock, description], i) => ({
  id: `P-${101 + i}`,
  img,
  name,
  variant,
  category,
  price,
  cost: Math.round(price * 0.42),
  sku: `ALN-${sku}`,
  stock,
  status: img === 'basket-charcoal' ? 'draft' : 'active',
  description,
}));

const weights = Object.fromEntries(catalogue.map(c => [c[0], c[6]]));

/* ---------- People and places ---------- */

const FIRST = ['Ana', 'Maria', 'Jose', 'Juan', 'Carlo', 'Bea', 'Miguel', 'Isabel', 'Paolo', 'Nina', 'Rafael', 'Camille', 'Gabriel', 'Kristine', 'Joaquin', 'Patricia', 'Luis', 'Angela', 'Marco', 'Sofia', 'Daniel', 'Trisha', 'Enzo', 'Louise', 'Andrea', 'Francis', 'Jasmine', 'Nathan', 'Clarice', 'Ramon', 'Elaine', 'Victor', 'Bianca', 'Leo', 'Hannah', 'Arvin', 'Danica', 'Mateo', 'Yna', 'Rico'];
const LAST = ['Reyes', 'Santos', 'Cruz', 'Bautista', 'Garcia', 'Mendoza', 'Torres', 'Flores', 'Ramos', 'Villanueva', 'Aquino', 'Castillo', 'Navarro', 'Domingo', 'Salazar', 'Mercado', 'Pascual', 'Ocampo', 'Valdez', 'Lim', 'Tan', 'Dizon', 'Soriano', 'Manalo', 'Gonzales', 'Fernandez', 'Aguilar', 'De Leon', 'Hernandez', 'Lopez'];
const CITIES = [['Quezon City', 14], ['Makati', 10], ['Taguig', 9], ['Cebu City', 9], ['Pasig', 8], ['Davao City', 7], ['Parañaque', 6], ['Manila', 6], ['Tanza', 4], ['Iloilo City', 4], ['Baguio', 4], ['Cagayan de Oro', 4], ['Bacolod', 3], ['Angeles', 3]];
const STREETS = ['Mabini', 'Rizal', 'Bonifacio', 'Del Pilar', 'Luna', 'Aguinaldo', 'Magsaysay', 'Quezon'];

function pickWeighted(r, list) {
  const total = list.reduce((s, x) => s + x[1], 0);
  let t = r() * total;
  for (const x of list) { t -= x[1]; if (t <= 0) return x[0]; }
  return list[list.length - 1][0];
}

export const PAYMENTS = ['Card', 'GCash', 'Maya', 'Cash on delivery', 'Bank transfer'];
export const CHANNELS = ['Website', 'Mobile app', 'Marketplace', 'Social'];
export const STATUSES = ['new', 'packing', 'shipped', 'delivered', 'cancelled', 'refunded'];
export const STATUS_LABEL = { new: 'New', packing: 'Packing', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled', refunded: 'Refunded' };
export const NEXT_STATUS = { new: 'packing', packing: 'shipped', shipped: 'delivered' };
export const COUPONS = { WELCOME10: 'rate:0.10', SALE1111: 'rate:0.11', SALE1212: 'rate:0.12', SAVE150: 'flat:150', FREESHIP: 'ship' };

const HOURS = [1, .6, .4, .3, .3, .5, 1, 2, 3, 4, 5, 5.5, 6.5, 6, 5, 4.5, 4.5, 5, 5.5, 6.5, 8, 8.5, 6.5, 3];

/* ---------- Orders, customers and daily traffic ---------- */

export function priceOrder(lines, code, ship = true) {
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const rule = COUPONS[code] || '';
  let discount = 0;
  if (rule.startsWith('rate:')) discount = Math.round(subtotal * Number(rule.slice(5)));
  if (rule.startsWith('flat:') && subtotal >= 1500) discount = Number(rule.slice(5));
  const net = subtotal - discount;
  const shipping = !ship || rule === 'ship' || net >= 2000 ? 0 : 120;
  const total = net + shipping;
  return { subtotal, discount, shipping, total, vat: Math.round((total * 12 / 112) * 100) / 100 };
}

export function buildTimeline(order, now = NOW) {
  const t0 = order.ts;
  const clamp = t => Math.min(t, now);
  const events = [{ at: clamp(t0), label: 'Order placed', note: `${order.channel}, paid by ${order.payment}` }];
  const reached = ['packing', 'shipped', 'delivered'].indexOf(order.status);
  if (order.status === 'cancelled') events.push({ at: clamp(t0 + 3 * 36e5), label: 'Order cancelled', note: 'Cancelled before shipping' });
  else {
    const offsets = [4 * 36e5, 26 * 36e5, 3.4 * DAY];
    const labels = [
      ['Packing started', 'Items are being picked and wrapped'],
      ['Shipped', `Tracking ${order.tracking}`],
      ['Delivered', 'Left with the recipient'],
    ];
    const upto = order.status === 'refunded' ? 2 : reached;
    for (let i = 0; i <= upto; i++) events.push({ at: clamp(t0 + offsets[i]), label: labels[i][0], note: labels[i][1] });
    if (order.status === 'refunded') events.push({ at: clamp(t0 + 5 * DAY), label: 'Refund issued', note: `${order.payment === 'Cash on delivery' ? 'Bank transfer' : order.payment} refund of full amount` });
  }
  return events;
}

function generate() {
  const r = rng(20261220);
  const products = seedProducts();
  const byImg = Object.fromEntries(products.map(p => [p.img, p]));
  const pool = Object.keys(weights).map(k => [k, weights[k]]);

  // Candidate customers, handed out as they place their first order.
  const names = new Set(['Ana Reyes']);
  const candidates = [];
  while (candidates.length < 900) {
    const name = `${FIRST[Math.floor(r() * FIRST.length)]} ${LAST[Math.floor(r() * LAST.length)]}`;
    if (names.has(name)) continue;
    names.add(name);
    candidates.push({ name, city: pickWeighted(r, CITIES) });
  }
  let nextCandidate = 0;
  const customers = [];
  const emailSeen = new Set();
  const makeCustomer = (c, ts) => {
    let email = `${c.name.toLowerCase().replaceAll(' ', '.')}@example.com`;
    if (emailSeen.has(email)) email = email.replace('@', `${customers.length + 1}@`);
    emailSeen.add(email);
    const cust = {
      id: `C-${1001 + customers.length}`,
      name: c.name,
      email,
      phone: `+63 9${Math.floor(r() * 90 + 10)} ${String(Math.floor(r() * 1000)).padStart(3, '0')} ${String(Math.floor(r() * 10000)).padStart(4, '0')}`,
      city: c.city,
      address: `${Math.floor(r() * 180 + 1)} ${STREETS[Math.floor(r() * STREETS.length)]} Street, ${c.city}`,
      joinedTs: ts,
      orders: 0,
    };
    customers.push(cust);
    return cust;
  };
  const addCustomer = ts => makeCustomer(candidates[nextCandidate++], ts);

  const orders = [];
  const visitorsByDay = {};
  const hourNow = new Date(NOW).getHours();

  for (let d = 364; d >= 0; d--) {
    const date = addDays(TODAY, -d);
    const dow = date.getDay();
    const dom = date.getDate();
    const month = date.getMonth() + 1;
    let lambda = (2.7 + 2.6 * (1 - d / 364)) * [1.15, 1, .92, .92, .98, 1.08, 1.05][dow];
    if (dom === 15 || dom === 30) lambda *= 1.25;
    if (month === dom && month >= 9) lambda *= month === 11 ? 3 : month === 12 ? 2.6 : 1.8;
    if (month === 11 && dow === 5 && dom >= 22 && dom <= 28) lambda *= 2.1;
    if (month === 12 && dom <= 24) lambda *= 1 + (0.5 * dom) / 24;
    if (d === 0) lambda *= (hourNow + 1) / 24 * 1.3;

    // Poisson draw.
    const L = Math.exp(-lambda);
    let count = 0, p = 1;
    do { count++; p *= r(); } while (p > L);
    count -= 1;
    // Pull the random swings toward the expected value so the charts read as a trend, not noise.
    count = Math.max(1, Math.round(lambda + (count - lambda) * 0.55));
    if (d === 0) count = Math.max(count, 5);

    const hourPool = HOURS.map((w, h) => [h, d === 0 && h > hourNow ? 0 : w]);
    visitorsByDay[dayKey(date)] = 0;

    for (let k = 0; k < count; k++) {
      const hour = pickWeighted(r, hourPool);
      let ts = date.getTime() + hour * 36e5 + Math.floor(r() * 36e5);
      // Nothing may be newer than the featured order placed a few minutes ago.
      if (d === 0 && ts > NOW - 9 * 60000) ts = NOW - (9 + Math.floor(r() * 90)) * 60000;
      const returning = customers.length > 20 && r() < 0.5;
      let customer;
      if (returning || nextCandidate >= candidates.length) {
        const idx = Math.floor(Math.pow(r(), 1.6) * customers.length);
        customer = customers[idx];
      } else customer = addCustomer(ts);
      const first = customer.orders === 0;
      customer.orders += 1;

      const nLines = r() < .5 ? 1 : r() < .64 ? 2 : r() < .72 ? 3 : 4;
      const chosen = new Set();
      const lines = [];
      while (lines.length < nLines) {
        const key = pickWeighted(r, pool);
        if (chosen.has(key)) continue;
        chosen.add(key);
        const prod = byImg[key];
        lines.push({ productId: prod.id, name: prod.name, variant: prod.variant, img: key, price: prod.price, qty: r() < .8 ? 1 : r() < .75 ? 2 : 3 });
      }

      let code = '';
      if (month === 11 && dom === 11 && r() < .55) code = 'SALE1111';
      else if (month === 12 && dom === 12 && r() < .55) code = 'SALE1212';
      else if (first && r() < .32) code = 'WELCOME10';
      else if (r() < .06) code = 'SAVE150';
      else if (r() < .04) code = 'FREESHIP';
      const money = priceOrder(lines, code);

      const age = d;
      const u = r();
      let status;
      if (age === 0) status = u < .55 ? 'new' : u < .95 ? 'packing' : 'shipped';
      else if (age === 1) status = u < .05 ? 'new' : u < .4 ? 'packing' : 'shipped';
      else if (age <= 3) status = u < .05 ? 'packing' : u < .65 ? 'shipped' : 'delivered';
      else status = u < .94 ? 'delivered' : u < .97 ? 'cancelled' : 'refunded';

      orders.push({
        ts,
        customerId: customer.id,
        channel: pickWeighted(r, [['Website', 52], ['Mobile app', 24], ['Marketplace', 14], ['Social', 10]]),
        payment: pickWeighted(r, [['Card', 30], ['GCash', 32], ['Maya', 8], ['Cash on delivery', 22], ['Bank transfer', 8]]),
        status,
        code,
        lines,
        ...money,
      });
    }
  }

  // Today's featured order: the one the email template is written for.
  const ana = makeCustomer({ name: 'Ana Reyes', city: 'Quezon City' }, NOW);
  ana.address = '123 Example Street, Sample City 0000';
  const feat = [
    { productId: 'P-101', name: 'Stoneware mug set', variant: 'Sage glaze, set of 2', img: 'mug-sage', price: 1290, qty: 1 },
    { productId: 'P-103', name: 'Linen throw blanket', variant: 'Oat, 130 × 170 cm', img: 'throw-oat', price: 2450, qty: 1 },
    { productId: 'P-106', name: 'Soy candle, Pandan & Rain', variant: '220 g jar', img: 'candle-pandan', price: 680, qty: 2 },
  ];
  ana.orders += 1;
  orders.push({
    ts: NOW - 7 * 60000,
    customerId: ana.id,
    channel: 'Website',
    payment: 'Card',
    status: 'new',
    code: 'WELCOME10',
    lines: feat,
    ...priceOrder(feat, 'WELCOME10'),
  });

  orders.sort((a, b) => a.ts - b.ts);
  const last = 10428;
  const first = last - (orders.length - 1);
  orders.forEach((o, i) => {
    o.no = first + i;
    o.id = `ALN-${o.no}`;
    o.day = dayKey(new Date(o.ts));
    o.tracking = `AL${String(o.no * 7919).slice(0, 9)}PH`;
    o.timeline = buildTimeline(o);
    o.notes = [];
  });

  // Visitors: derive sessions from orders so the funnel lines up with real conversion.
  const perDay = {};
  for (const o of orders) perDay[o.day] = (perDay[o.day] || 0) + 1;
  for (const k of Object.keys(visitorsByDay)) {
    const n = perDay[k] || 0;
    const conv = 0.021 + 0.007 * rng(k.split('-').join('') | 0)();
    visitorsByDay[k] = Math.round((n || 2) / conv);
  }

  for (const c of customers) {
    const mine = orders.filter(o => o.customerId === c.id);
    c.joinedTs = mine.length ? mine[0].ts : c.joinedTs;
  }

  return { orders: orders.reverse(), customers, products, visitorsByDay };
}

const generated = generate();

export const seed = () => ({
  orders: generated.orders.map(o => ({ ...o, notes: [], timeline: [...o.timeline] })),
  customers: generated.customers.map(c => ({ ...c })),
  products: seedProducts(),
});

export const visitorsByDay = generated.visitorsByDay;

export const seedTeam = () => [
  { id: 'U-1', name: 'Demo Admin', email: 'demo@alon.example', role: 'Owner', lastActive: 'Now' },
  { id: 'U-2', name: 'Rina Dela Cruz', email: 'rina@alon.example', role: 'Admin', lastActive: '2 hours ago' },
  { id: 'U-3', name: 'Paolo Mercado', email: 'paolo@alon.example', role: 'Staff', lastActive: 'Yesterday' },
  { id: 'U-4', name: 'Jules Aquino', email: 'jules@alon.example', role: 'Viewer', lastActive: '3 days ago' },
];

export const seedSettings = () => ({
  storeName: 'Alon Goods',
  supportEmail: 'hello@alon.example',
  timezone: 'Asia/Manila',
  lowStock: 10,
  notify: { newOrder: true, lowStock: true, refunds: true, digest: false },
  density: 'comfortable',
});

export const seedNotifications = () => [
  { id: 'n1', text: 'New order ALN-10428 from Ana Reyes', to: '/orders/ALN-10428', ts: NOW - 7 * 60000, read: false },
  { id: 'n2', text: 'Soy candle, Calamansi & Mint is low on stock (6 left)', to: '/products?q=calamansi', ts: NOW - 3 * 36e5, read: false },
  { id: 'n3', text: 'Seagrass basket, Charcoal is out of stock', to: '/products?q=charcoal', ts: NOW - 20 * 36e5, read: false },
  { id: 'n4', text: 'Weekly sales report is ready', to: '/analytics', ts: NOW - 2 * DAY, read: true },
];
