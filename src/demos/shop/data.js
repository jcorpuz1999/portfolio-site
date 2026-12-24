/*
 * What the storefront sells. The catalogue is shared with the store admin
 * (../catalog.js); here the twelve stock items are grouped into products with
 * colour options, and given the extras a shop page needs: ratings, details,
 * care notes and a few sample reviews. Every name and review is made up.
 */
import { CATEGORIES, productImage, seedProducts } from '../catalog';

export { CATEGORIES, productImage };

const cutouts = import.meta.glob('../../assets/demos/cutouts/*.svg', { eager: true, query: '?url', import: 'default' });
export const cutoutImage = key => cutouts[`../../assets/demos/cutouts/${key}.svg`];

const SWATCH = {
  'mug-sage': '#7fa68c', 'mug-clay': '#cdbba4',
  'throw-oat': '#d9c9a8', 'throw-stone': '#b8b0a3',
  'planter-slate': '#6f8696', 'planter-chalk': '#e4e3de',
  'basket-natural': '#c9a96e', 'basket-charcoal': '#3b3f42',
};

const META = {
  'Stoneware mug set': {
    rating: 4.9, reviews: 212, badge: 'Best seller', popularity: 10, newest: 4,
    details: ['Two 300 ml mugs, hand-glazed stoneware', 'Dishwasher and microwave safe', 'Each glaze pools a little differently, so no two sets match exactly'],
    care: ['Top-rack dishwasher safe', 'Avoid sudden temperature changes', 'Stackable for storage'],
  },
  'Linen throw blanket': {
    rating: 4.8, reviews: 143, badge: 'Best seller', popularity: 9, newest: 3,
    details: ['100% stonewashed linen, 130 × 170 cm', 'Hand-knotted fringe on the short edges', 'Softens and drapes better with every wash'],
    care: ['Machine wash cold, gentle cycle', 'Tumble dry low or line dry', 'Wrinkles are part of the look'],
  },
  'Linen napkins': {
    rating: 4.7, reviews: 96, badge: '', popularity: 6, newest: 2,
    details: ['Set of four, 45 × 45 cm', 'Stonewashed linen, hemmed by hand', 'Pairs with the stoneware mugs'],
    care: ['Machine wash warm', 'Line dry for the softest finish', 'Iron damp if you want crisp edges'],
  },
  'Soy candle, Pandan & Rain': {
    rating: 4.9, reviews: 188, badge: 'Best seller', popularity: 8, newest: 6,
    details: ['220 g soy wax in a reusable glass jar', 'About 45 hours of burn time', 'Cotton wick, poured in small batches'],
    care: ['Trim the wick to 5 mm before each burn', 'Burn for at least an hour so the wax melts evenly', 'Keep away from drafts and out of reach of pets'],
  },
  'Soy candle, Cedar & Smoke': {
    rating: 4.8, reviews: 121, badge: 'New', popularity: 7, newest: 9,
    details: ['220 g soy wax in a reusable glass jar', 'About 45 hours of burn time', 'Warm woods with a thread of smoke'],
    care: ['Trim the wick to 5 mm before each burn', 'Burn for at least an hour so the wax melts evenly', 'Keep away from drafts and out of reach of pets'],
  },
  'Soy candle, Calamansi & Mint': {
    rating: 4.6, reviews: 74, badge: 'New', popularity: 5, newest: 10,
    details: ['220 g soy wax in a reusable glass jar', 'About 45 hours of burn time', 'Bright citrus with cool mint'],
    care: ['Trim the wick to 5 mm before each burn', 'Burn for at least an hour so the wax melts evenly', 'Keep away from drafts and out of reach of pets'],
  },
  'Ceramic planter': {
    rating: 4.7, reviews: 88, badge: '', popularity: 4, newest: 5,
    details: ['16 cm glazed ceramic with drainage hole', 'Matching saucer included', 'Fits a 14 cm nursery pot'],
    care: ['Wipe clean with a damp cloth', 'Empty the saucer after watering', 'Not frost proof'],
  },
  'Seagrass basket': {
    rating: 4.8, reviews: 109, badge: '', popularity: 3, newest: 1,
    details: ['Woven seagrass with sturdy handles', 'About 38 cm wide and 30 cm deep', 'Holds a throw, laundry or kindling'],
    care: ['Spot clean with a dry brush', 'Keep out of standing water', 'Natural variation in colour is expected'],
  },
};

export const slugify = s => s.toLowerCase().replace(/&/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function group() {
  const families = new Map();
  for (const p of seedProducts()) {
    if (!families.has(p.name)) families.set(p.name, []);
    families.get(p.name).push(p);
  }
  return [...families.entries()].map(([name, items]) => {
    const meta = META[name];
    const first = items[0];
    const [, ...rest] = first.variant.split(', ');
    const single = items.length === 1;
    const variants = items.map(p => ({
      id: p.id,
      sku: p.sku,
      img: p.img,
      label: single ? (first.variant.split(', ')[0]) : p.variant.split(', ')[0],
      swatch: SWATCH[p.img],
      price: p.price,
      stock: p.stock,
      available: p.status === 'active' && p.stock > 0,
      low: p.status === 'active' && p.stock > 0 && p.stock <= 8,
    }));
    return {
      slug: slugify(name),
      name,
      category: first.category,
      description: first.description,
      spec: rest.join(', ') || (single ? first.variant : ''),
      price: Math.min(...items.map(i => i.price)),
      variants,
      options: single ? 0 : items.length,
      ...meta,
    };
  });
}

export const PRODUCTS = group();

const bySlug = new Map(PRODUCTS.map(p => [p.slug, p]));
const bySku = new Map(PRODUCTS.flatMap(p => p.variants.map(v => [v.sku, { product: p, variant: v }])));

export const getProduct = slug => bySlug.get(slug);
export const getVariant = sku => bySku.get(sku);
export const defaultVariant = product => product.variants.find(v => v.available) || product.variants[0];
export const categoryCount = cat => PRODUCTS.filter(p => p.category === cat).length;

export const relatedTo = product =>
  PRODUCTS.filter(p => p.slug !== product.slug)
    .sort((a, b) => (b.category === product.category) - (a.category === product.category) || b.popularity - a.popularity)
    .slice(0, 4);

export function searchProducts(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const words = q.split(/\s+/);
  return PRODUCTS.filter(p => {
    const hay = `${p.name} ${p.category} ${p.description} ${p.variants.map(v => v.label).join(' ')}`.toLowerCase();
    return words.every(w => hay.includes(w));
  });
}

export const SORTS = [
  ['featured', 'Featured'],
  ['price-asc', 'Price, low to high'],
  ['price-desc', 'Price, high to low'],
  ['rating', 'Best rated'],
  ['newest', 'Newest'],
];

export function sortProducts(list, sort) {
  const out = list.slice();
  const by = {
    featured: (a, b) => b.popularity - a.popularity,
    'price-asc': (a, b) => a.price - b.price || b.popularity - a.popularity,
    'price-desc': (a, b) => b.price - a.price || b.popularity - a.popularity,
    rating: (a, b) => b.rating - a.rating || b.reviews - a.reviews,
    newest: (a, b) => b.newest - a.newest,
  };
  return out.sort(by[sort] || by.featured);
}

export const PRICE_BANDS = [
  ['u1000', 'Under ₱1,000', 0, 999],
  ['1000', '₱1,000 to ₱2,000', 1000, 2000],
  ['o2000', 'Over ₱2,000', 2001, Infinity],
];

/* ---------- Reviews (sample) ---------- */

const REVIEW_POOL = [
  ['Marian', 'Cebu City', 5, 'Better than the photos', 'Arrived well wrapped and looks even nicer in person. We use it every single day now.'],
  ['Paolo', 'Quezon City', 5, 'Gift that landed', 'Bought one for my sister and ended up ordering another for myself. The finish is lovely.'],
  ['Trisha', 'Davao City', 4, 'Lovely, runs slightly small', 'Beautiful quality and packaging. It is a touch smaller than I pictured, but I would buy again.'],
  ['Joaquin', 'Makati', 5, 'Feels properly made', 'You can tell someone took their time. It has held up through weeks of daily use.'],
  ['Bea', 'Iloilo City', 5, 'Quick delivery', 'Ordered on Monday, here by Thursday. Customer service answered my question within an hour.'],
  ['Rafael', 'Taguig', 4, 'Solid and simple', 'Does exactly what I wanted and looks calm on the shelf. Would like more colour options.'],
  ['Camille', 'Pasig', 5, 'Quietly lovely', 'Subtle, tidy and well made. Already on my second one.'],
  ['Luis', 'Baguio', 5, 'Worth it', 'I hesitated at the price, then used it for a week. No regrets.'],
];

export function reviewsFor(product) {
  const start = PRODUCTS.indexOf(product) % REVIEW_POOL.length;
  return [0, 1, 2].map(i => {
    const [name, city, rating, title, body] = REVIEW_POOL[(start + i * 3) % REVIEW_POOL.length];
    return { id: `${product.slug}-${i}`, name, city, rating, title, body, daysAgo: 6 + ((start + i * 5) % 40) };
  });
}

/** Share of reviews at each star level, built from the average so the bars match the headline. */
export function ratingSplit(rating) {
  const five = Math.round(40 + (rating - 4) * 50);
  const four = Math.round(100 - five - 4);
  return [five, four, 3, 1, 0].map(n => Math.max(0, n)).map(n => n);
}

/* ---------- A sample order to track ---------- */

export const SAMPLE_ORDER = {
  id: 'ALN-10428',
  email: 'ana.reyes@example.com',
  name: 'Ana Reyes',
  lines: [
    { sku: 'ALN-MUG-SAG', qty: 1 },
    { sku: 'ALN-THR-OAT', qty: 1 },
    { sku: 'ALN-CND-PAN', qty: 2 },
  ],
  code: 'WELCOME10',
  payment: { method: 'Card', last4: '4242', brand: 'Visa' },
  address: { line1: '123 Example Street', line2: '', city: 'Quezon City', province: 'Metro Manila', postal: '1100' },
  delivery: 'standard',
  minutesAgo: 7,
};
