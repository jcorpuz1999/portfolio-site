import { Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import '@fontsource-variable/bricolage-grotesque/standard.css';
import '@fontsource-variable/hanken-grotesk/index.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/atoms.css';
import './styles/molecules.css';
import './styles/organisms.css';
import './styles/pages.css';
import ShopProvider from './ShopProvider';
import ShopLayout from './templates/ShopLayout';
import CheckoutLayout from './templates/CheckoutLayout';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import Product from './pages/Product';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Confirmation from './pages/Confirmation';
import Track from './pages/Track';
import Wishlist from './pages/Wishlist';
import Help from './pages/Help';
import Design from './pages/Design';
import NotFound from './pages/NotFound';

/* The storefront. Everything under /projects/shop lives here. */
export default function ShopApp() {
  return (
    <div className="shop">
      <MotionConfig reducedMotion="user">
        <ShopProvider>
          <Routes>
            <Route element={<ShopLayout />}>
              <Route index element={<Home />} />
              <Route path="shop" element={<Catalog />} />
              <Route path="product/:slug" element={<Product />} />
              <Route path="cart" element={<Cart />} />
              <Route path="order/:id" element={<Confirmation />} />
              <Route path="track" element={<Track />} />
              <Route path="wishlist" element={<Wishlist />} />
              <Route path="help/:topic" element={<Help />} />
              <Route path="design" element={<Design />} />
              <Route path="*" element={<NotFound />} />
            </Route>
            <Route element={<CheckoutLayout />}>
              <Route path="checkout" element={<Checkout />} />
            </Route>
          </Routes>
        </ShopProvider>
      </MotionConfig>
    </div>
  );
}
