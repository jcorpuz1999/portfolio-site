import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import { to } from '../paths';
import DemoBar from '../organisms/DemoBar';
import Logo from '../atoms/Logo';

/*
 * Checkout is kept quiet on purpose: no shop navigation, no promotions, no
 * motion beyond feedback. Fewer exits and fewer distractions help people finish.
 */
export default function CheckoutLayout() {
  const skip = e => { e.preventDefault(); document.getElementById('s-main')?.focus(); };
  return (
    <>
      <a href="#s-main" className="s-skip" onClick={skip}>Skip to content</a>
      <DemoBar />
      <header className="s-cohead">
        <div className="s-wrap s-cohead__in">
          <Link to={to('/cart')} className="s-cohead__back"><ArrowLeft size={18} aria-hidden="true" /> <span>Back to cart</span></Link>
          <Logo />
          <p className="s-cohead__secure"><Lock size={16} aria-hidden="true" /> <span>Demo checkout</span></p>
        </div>
      </header>
      <main id="s-main" className="s-main" tabIndex={-1}><Outlet /></main>
      <footer className="s-cofoot">
        <div className="s-wrap">
          <Link to={to('/help/shipping')}>Shipping</Link>
          <Link to={to('/help/returns')}>Returns</Link>
          <Link to={to('/help/contact')}>Contact</Link>
        </div>
      </footer>
    </>
  );
}
