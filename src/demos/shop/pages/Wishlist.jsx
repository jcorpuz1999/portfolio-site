import { Heart } from 'lucide-react';
import { PRODUCTS } from '../data';
import { to } from '../paths';
import { useShop, useTitle } from '../hooks';
import Button from '../atoms/Button';
import EmptyState from '../molecules/EmptyState';
import ProductGrid from '../organisms/ProductGrid';

export default function Wishlist() {
  const shop = useShop();
  useTitle('Wishlist');
  const saved = PRODUCTS.filter(p => shop.wishlist.includes(p.slug));
  return (
    <div className="s-wrap s-section">
      <header className="s-catalog__head"><h1 className="s-h1">Wishlist</h1><p className="s-muted" role="status">{saved.length} saved</p></header>
      {saved.length ? <ProductGrid products={saved} /> : (
        <EmptyState icon={Heart} title="Nothing saved yet" action={<Button to={to('/shop')} size="lg">Browse the shop</Button>}>
          Tap the heart on any product to keep it here for later.
        </EmptyState>
      )}
    </div>
  );
}
