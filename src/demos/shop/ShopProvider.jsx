import SuccessIcon from '../../components/SuccessIcon';
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Info, X } from 'lucide-react';
import { ShopContext, ToastContext, UiContext } from './contexts';
import { MAX_QTY, initialState, reducer, save } from './store';
import { getVariant } from './data';
import { checkCoupon, totalsFor } from './lib/pricing';
import { recordShopOrder, nextShopOrderNo } from '../bridge';

let toastId = 0;

function ToastHost({ toasts, dismiss }) {
  return (
    <div className="s-toasts" role="region" aria-label="Notifications" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map(t => (
          <motion.div
            key={t.id}
            className={`s-toast s-toast--${t.tone}`}
            layout
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.24, ease: [0.2, 0.8, 0.2, 1] } }}
            exit={{ opacity: 0, y: 8, transition: { duration: 0.15, ease: [0.4, 0, 1, 1] } }}
          >
            {t.tone === 'good' ? <SuccessIcon size={18} /> : <Info size={16} aria-hidden="true" />}
            <span className="s-toast__text">{t.text}</span>
            {t.action && (
              <button type="button" className="s-toast__action" onClick={() => { t.action.run(); dismiss(t.id); }}>
                {t.action.label}
              </button>
            )}
            <button type="button" className="s-toast__x" aria-label="Dismiss" onClick={() => dismiss(t.id)}><X size={14} aria-hidden="true" /></button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export default function ShopProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const [toasts, setToasts] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const cartIconRef = useRef(null);
  const registerCartIcon = useCallback(el => { cartIconRef.current = el; }, []);
  const getCartIcon = useCallback(() => cartIconRef.current, []);
  const timers = useRef(new Map());

  useEffect(() => { save(state); }, [state]);
  useEffect(() => { const t = timers.current; return () => t.forEach(clearTimeout); }, []);

  const dismiss = useCallback(id => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setToasts(list => list.filter(t => t.id !== id));
  }, []);

  const toast = useCallback((text, options = {}) => {
    toastId += 1;
    const id = toastId;
    setToasts(list => [...list.slice(-2), { id, text, tone: 'good', ...options }]);
    timers.current.set(id, setTimeout(() => dismiss(id), options.action ? 7000 : 4000));
  }, [dismiss]);

  /* Cart lines joined with their product, dropping anything that no longer exists. */
  const items = useMemo(() => state.lines.map(l => {
    const hit = getVariant(l.sku);
    return hit ? { ...l, product: hit.product, variant: hit.variant, price: hit.variant.price, name: hit.product.name, img: hit.variant.img } : null;
  }).filter(Boolean), [state.lines]);

  const count = useMemo(() => items.reduce((s, i) => s + i.qty, 0), [items]);
  const pricing = useMemo(() => items.map(i => ({ price: i.price, qty: i.qty })), [items]);

  const api = useMemo(() => ({
    items,
    count,
    promo: state.promo,
    wishlist: state.wishlist,
    orders: state.orders,
    draft: state.draft,
    totals: (method = 'standard') => totalsFor(pricing, state.promo, method),
    add: (sku, qty = 1) => {
      const hit = getVariant(sku);
      if (hit) dispatch({ type: 'add', sku, qty, stock: hit.variant.stock });
    },
    inCart: sku => state.lines.find(l => l.sku === sku)?.qty || 0,
    setQty: (sku, qty) => {
      const hit = getVariant(sku);
      if (hit) dispatch({ type: 'qty', sku, qty, cap: Math.min(MAX_QTY, hit.variant.stock) });
    },
    remove: sku => {
      const index = state.lines.findIndex(l => l.sku === sku);
      const line = state.lines[index];
      const item = items.find(i => i.sku === sku);
      dispatch({ type: 'remove', sku });
      if (line && item) {
        toast(`Removed ${item.name}`, { tone: 'info', action: { label: 'Undo', run: () => dispatch({ type: 'restore', line, index }) } });
      }
    },
    applyPromo: raw => {
      const net = pricing.reduce((s, l) => s + l.price * l.qty, 0);
      const r = checkCoupon(raw, net);
      if (r.ok) dispatch({ type: 'promo', code: r.code });
      return r;
    },
    clearPromo: () => dispatch({ type: 'promo', code: '' }),
    toggleWish: product => {
      const had = state.wishlist.includes(product.slug);
      dispatch({ type: 'wish', slug: product.slug });
      toast(had ? `Removed ${product.name} from your wishlist` : `Saved ${product.name} to your wishlist`, { tone: had ? 'info' : 'good' });
    },
    isWished: slug => state.wishlist.includes(slug),
    saveDraft: patch => dispatch({ type: 'draft', patch }),
    /* Turns the cart into an order, hands it to the admin, and empties the cart. */
    placeOrder: ({ customer, address, delivery, payment, range }) => {
      const at = Date.now();
      const no = nextShopOrderNo();
      const method = delivery;
      const totals = totalsFor(pricing, state.promo, method);
      const lines = items.map(i => ({ sku: i.sku, productId: i.variant.id, name: i.name, variant: i.variant.label, img: i.img, price: i.price, qty: i.qty }));
      const order = { id: `ALN-${no}`, no, at, customer, address, delivery: method, range, payment, code: state.promo, lines, totals };
      recordShopOrder({
        at, no, code: state.promo, shipping: totals.shipping,
        payment: payment.method,
        customer: { name: customer.name, email: customer.email, phone: customer.phone, city: address.city, address: `${address.line1}, ${address.city}` },
        lines: lines.map(l => ({ productId: l.productId, qty: l.qty })),
      });
      dispatch({ type: 'placed', order });
      return order;
    },
  }), [items, count, pricing, state, toast]);

  const ui = useMemo(() => ({
    cartOpen, openCart: () => setCartOpen(true), closeCart: () => setCartOpen(false),
    searchOpen, setSearchOpen,
    registerCartIcon, getCartIcon,
  }), [cartOpen, searchOpen, registerCartIcon, getCartIcon]);

  const toastApi = useMemo(() => ({ toast }), [toast]);

  return (
    <ShopContext.Provider value={api}>
      <UiContext.Provider value={ui}>
        <ToastContext.Provider value={toastApi}>
          {children}
          <ToastHost toasts={toasts} dismiss={dismiss} />
        </ToastContext.Provider>
      </UiContext.Provider>
    </ShopContext.Provider>
  );
}
