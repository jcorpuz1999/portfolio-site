import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, X } from 'lucide-react';
import { useShop, useUi, useDialog } from '../hooks';
import { DUR, EASE } from '../motion';
import { to } from '../paths';
import Button from '../atoms/Button';
import EmptyState from '../molecules/EmptyState';
import FreeShippingMeter from '../molecules/FreeShippingMeter';
import AnimatedPrice from '../molecules/AnimatedPrice';
import CartLine from './CartLine';

function Panel({ onClose }) {
  const shop = useShop();
  const ref = useDialog(onClose);
  const totals = shop.totals();

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);

  return (
    <>
      {/* The scrim dims the page so attention stays on the cart. */}
      <motion.div className="s-scrim" onClick={onClose} aria-hidden="true"
        initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: DUR.base } }} exit={{ opacity: 0, transition: { duration: DUR.fast } }} />
      <motion.aside ref={ref} className="s-drawer" role="dialog" aria-modal="true" aria-label="Your cart" tabIndex={-1}
        initial={{ x: '100%' }} animate={{ x: 0, transition: { duration: 0.28, ease: EASE.out } }} exit={{ x: '100%', transition: { duration: 0.2, ease: EASE.in } }}>
        <div className="s-drawer__head">
          <h2 className="s-h3">Your cart {shop.count > 0 && <span className="s-muted">({shop.count})</span>}</h2>
          <button type="button" className="s-iconbtn" aria-label="Close cart" onClick={onClose} data-autofocus><X size={22} aria-hidden="true" /></button>
        </div>
        {shop.items.length === 0 ? (
          <EmptyState icon={ShoppingBag} title="Your cart is empty" action={<Button to={to('/shop')} onClick={onClose}>Start shopping</Button>}>
            Add something from the shop and it will wait here.
          </EmptyState>
        ) : (
          <>
            <div className="s-drawer__body">
              <FreeShippingMeter toFree={totals.toFree} />
              <ul className="s-lines">
                {shop.items.map(i => <CartLine key={i.sku} item={i} compact onNavigate={onClose} />)}
              </ul>
            </div>
            <div className="s-drawer__foot">
              <p className="s-drawer__sub"><span>Subtotal</span><AnimatedPrice value={totals.subtotal} className="s-price--lg" /></p>
              <p className="s-xs s-muted">Shipping and discounts are worked out at checkout.</p>
              <Button to={to('/checkout')} size="lg" full onClick={onClose}>Checkout</Button>
              <Button to={to('/cart')} variant="secondary" full onClick={onClose}>View cart</Button>
            </div>
          </>
        )}
      </motion.aside>
    </>
  );
}

export default function CartDrawer() {
  const ui = useUi();
  return <AnimatePresence>{ui.cartOpen && <Panel key="drawer" onClose={ui.closeCart} />}</AnimatePresence>;
}
