import { Outlet, useLocation } from 'react-router-dom';
import DemoBar from '../organisms/DemoBar';
import Header from '../organisms/Header';
import Footer from '../organisms/Footer';
import CartDrawer from '../organisms/CartDrawer';

/* The frame around every shop page. The page fades in when the route changes, not when filters do. */
export default function ShopLayout() {
  const { pathname } = useLocation();
  const skip = e => { e.preventDefault(); document.getElementById('s-main')?.focus(); };
  return (
    <>
      <a href="#s-main" className="s-skip" onClick={skip}>Skip to content</a>
      <DemoBar />
      <Header />
      <main id="s-main" className="s-main" tabIndex={-1}>
        <div key={pathname} className="s-page"><Outlet /></div>
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
}
