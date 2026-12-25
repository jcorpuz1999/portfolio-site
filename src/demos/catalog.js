/*
 * The product catalogue and pricing rules shared by the store admin and the
 * storefront, so both demos always agree on names, prices, SKUs and coupons.
 * All of it is made up.
 */

const imageUrls = import.meta.glob('../assets/demos/products/*.svg', { eager: true, query: '?url', import: 'default' });
export const productImage = key => imageUrls[`../assets/demos/products/${key}.svg`];

/* ---------- Catalogue ---------- */

export const CATEGORIES = ['Tableware', 'Textiles', 'Candles', 'Home'];

export const catalogue = [
  ['mug-sage', 'Stoneware mug set', 'Sage glaze, set of 2', 'Tableware', 1290, 'MUG-SAG', 10, 41, 'Hand-glazed stoneware mugs. Dishwasher safe, 300 ml each.'],
  ['mug-clay', 'Stoneware mug set', 'Clay glaze, set of 2', 'Tableware', 1290, 'MUG-CLY', 6, 28, 'The same mugs in a warm clay glaze.'],
  ['throw-oat', 'Linen throw blanket', 'Oat, 130 × 170 cm', 'Textiles', 2450, 'THR-OAT', 7, 17, 'Stonewashed linen that softens with every wash.'],
  ['throw-stone', 'Linen throw blanket', 'Stone, 130 × 170 cm', 'Textiles', 2450, 'THR-STN', 4, 9, 'Soft stone linen throw with a fringed edge.'],
  ['napkins-sage', 'Linen napkins', 'Sage, set of 4', 'Textiles', 780, 'NAP-SAG', 8, 63, 'Four generous napkins, hemmed by hand.'],
  ['candle-pandan', 'Soy candle, Pandan & Rain', '220 g jar', 'Candles', 680, 'CND-PAN', 12, 54, 'Green, grassy and a little sweet. About 45 hours of burn time.'],
  ['candle-cedar', 'Soy candle, Cedar & Smoke', '220 g jar', 'Candles', 680, 'CND-CED', 9, 37, 'Warm woods with a thread of smoke. About 45 hours of burn time.'],
  ['candle-calamansi', 'Soy candle, Calamansi & Mint', '220 g jar', 'Candles', 680, 'CND-CAL', 8, 6, 'Bright citrus with cool mint. About 45 hours of burn time.'],
  ['planter-slate', 'Ceramic planter', 'Slate, 16 cm', 'Home', 890, 'PLN-SLT', 6, 22, 'A glazed planter with a drainage hole and saucer.'],
  ['planter-chalk', 'Ceramic planter', 'Chalk, 16 cm', 'Home', 890, 'PLN-CHK', 5, 14, 'The same planter in a soft chalk glaze.'],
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


export const COUPONS = { WELCOME10: 'rate:0.10', SALE1111: 'rate:0.11', SALE1212: 'rate:0.12', SAVE150: 'flat:150', FREESHIP: 'ship' };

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
