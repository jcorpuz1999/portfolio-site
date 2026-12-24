import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { PRODUCTS, relatedTo } from '../data';
import { to } from '../paths';
import { useShop, useTitle } from '../hooks';
import Button from '../atoms/Button';
import Breadcrumbs from '../molecules/Breadcrumbs';
import EmptyState from '../molecules/EmptyState';
import FreeShippingMeter from '../molecules/FreeShippingMeter';
import PromoForm from '../molecules/PromoForm';
import SummaryRows from '../molecules/SummaryRows';
import CartLine from '../organisms/CartLine';
import ProductGrid from '../organisms/ProductGrid';

export default function Cart() {
  const shop = useShop();
  useTitle('Your cart');
  const totals = shop.totals();
  const inCart = new Set(shop.items.map(i => i.product.slug));
  const first = shop.items[0]?.product;
  const more = (first ? relatedTo(first) : PRODUCTS).filter(p => !inCart.has(p.slug)).slice(0, 4);

  if (shop.items.length === 0) {
    return (
      <div className="s-wrap s-section">
        <EmptyState icon={ShoppingBag} title="Your cart is empty" action={<Button to={to('/shop')} size="lg">Start shopping</Button>}>
          Anything you add will wait here. Your wishlist is a good place to start.
        </EmptyState>
        <p className="s-center"><Link to={to('/wishlist')} className="s-link">Open your wishlist</Link></p>
      </div>
    );
  }

  return (
    <div className="s-wrap s-cartpage">
      <Breadcrumbs trail={[{ label: 'Home', to: to('') }, { label: 'Cart' }]} />
      <h1 className="s-h1 s-cartpage__title">Your cart</h1>
      <div className="s-cartpage__grid">
        <section aria-label="Items in your cart">
          <ul className="s-lines">{shop.items.map(i => <CartLine key={i.sku} item={i} />)}</ul>
          <Link to={to('/shop')} className="s-link">Continue shopping</Link>
        </section>
        <aside className="s-card-panel s-cartpage__summary" aria-label="Order summary">
          <h2 className="s-h3">Order summary</h2>
          <FreeShippingMeter toFree={totals.toFree} />
          <PromoForm />
          <SummaryRows totals={totals} promo={shop.promo} />
          <Button to={to('/checkout')} size="lg" full>Go to checkout</Button>
          <p className="s-xs s-muted s-center">Delivery options and payment come next.</p>
        </aside>
      </div>
      {more.length > 0 && (
        <section className="s-section--tight" aria-labelledby="more-h">
          <h2 className="s-h2 s-sectionhead" id="more-h">Goes well with</h2>
          <ProductGrid products={more} />
        </section>
      )}
    </div>
  );
}
