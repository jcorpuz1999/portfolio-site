/* Cart, wishlist and orders. The reducer is pure; timestamps and ids arrive in the actions. */

export const MAX_QTY = 10;
const KEY = 'alon-shop-v1';

export function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && Array.isArray(raw.lines)) return raw;
  } catch { /* storage unavailable or damaged */ }
  return null;
}

export function save(state) {
  try {
    const { lines, promo, wishlist, draft } = state;
    localStorage.setItem(KEY, JSON.stringify({ lines, promo, wishlist, draft }));
  } catch { /* storage unavailable */ }
}

export const initialState = () => {
  const saved = load();
  return {
    lines: saved?.lines || [],
    promo: saved?.promo || '',
    wishlist: saved?.wishlist || [],
    draft: saved?.draft || null,
    orders: [],
  };
};

export function reducer(state, a) {
  switch (a.type) {
    case 'add': {
      const cap = Math.min(MAX_QTY, a.stock);
      const found = state.lines.find(l => l.sku === a.sku);
      if (found) {
        return { ...state, lines: state.lines.map(l => (l.sku === a.sku ? { ...l, qty: Math.min(cap, l.qty + a.qty) } : l)) };
      }
      return { ...state, lines: [...state.lines, { sku: a.sku, qty: Math.min(cap, a.qty) }] };
    }
    case 'qty':
      return { ...state, lines: state.lines.map(l => (l.sku === a.sku ? { ...l, qty: Math.max(1, Math.min(a.cap, a.qty)) } : l)) };
    case 'remove':
      return { ...state, lines: state.lines.filter(l => l.sku !== a.sku) };
    case 'restore': {
      if (state.lines.some(l => l.sku === a.line.sku)) return state;
      const lines = state.lines.slice();
      lines.splice(Math.min(a.index, lines.length), 0, a.line);
      return { ...state, lines };
    }
    case 'promo':
      return { ...state, promo: a.code };
    case 'wish':
      return { ...state, wishlist: state.wishlist.includes(a.slug) ? state.wishlist.filter(s => s !== a.slug) : [...state.wishlist, a.slug] };
    case 'draft':
      return { ...state, draft: { ...(state.draft || {}), ...a.patch } };
    case 'placed':
      return { ...state, lines: [], promo: '', orders: [a.order, ...state.orders] };
    default:
      return state;
  }
}
