import { useEffect, useRef, useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { useShop, useToast, useUi } from '../hooks';
import { flyToCart } from '../motion';
import { bestSrc } from '../../photos';
import Button from '../atoms/Button';
import { Spinner } from '../atoms/Spinner';

/*
 * Idle, then adding, then added, then back to idle. The photo flies to the cart
 * icon so the shopper sees where it went, and the toast offers a way to the cart.
 */
export default function AddToCartButton({ product, variant, qty = 1, getFlyEl, size = 'lg', full, short, onViewCart }) {
  const shop = useShop();
  const ui = useUi();
  const toast = useToast();
  const [phase, setPhase] = useState('idle');
  const timers = useRef([]);
  useEffect(() => { const t = timers.current; return () => t.forEach(clearTimeout); }, []);

  const inCart = shop.inCart(variant.sku);
  const room = Math.max(0, Math.min(10, variant.stock) - inCart);

  if (!variant.available) {
    return <Button variant="secondary" size={size} full={full} disabled>Sold out</Button>;
  }

  const click = () => {
    if (phase !== 'idle') return;
    if (room < 1) { toast(`You already have the most we can send in one order (${Math.min(10, variant.stock)}).`, { tone: 'info' }); return; }
    setPhase('adding');
    timers.current.push(setTimeout(() => {
      const n = Math.min(qty, room);
      /* The cart and the message update when the photo lands. */
      flyToCart(getFlyEl?.(), ui.getCartIcon(), bestSrc(variant.img, 160), () => {
        shop.add(variant.sku, n);
        toast(`${n > 1 ? `${n} × ` : ''}${product.name} added to your cart`, { action: { label: 'View cart', run: onViewCart || ui.openCart } });
        setPhase('added');
        timers.current.push(setTimeout(() => setPhase('idle'), 1600));
      });
    }, 220));
  };

  return (
    <Button variant="primary" size={size} full={full} className={phase === 'added' ? 'is-done' : ''} onClick={click} aria-live="polite">
      {phase === 'adding' && <><Spinner /> Adding</>}
      {phase === 'added' && <><Check size={18} aria-hidden="true" /> Added</>}
      {phase === 'idle' && <><ShoppingBag size={18} aria-hidden="true" /> {short ? 'Add' : 'Add to cart'}</>}
    </Button>
  );
}
