import { Link } from 'react-router-dom';
import { CATEGORIES } from '../data';
import { to } from '../paths';
import Logo from '../atoms/Logo';

export default function Footer() {
  return (
    <footer className="s-footer">
      <div className="s-wrap s-footer__grid">
        <div className="s-footer__brand">
          <Logo />
          <p className="s-small s-muted">Everyday objects for the table, the sofa and the shelf. A demo store built for a portfolio, so nothing here ships.</p>
        </div>
        <nav aria-label="Shop categories">
          <h2 className="s-footer__h">Shop</h2>
          <ul>
            <li><Link to={to('/shop')}>All products</Link></li>
            {CATEGORIES.map(c => <li key={c}><Link to={`${to('/shop')}?category=${c}`}>{c}</Link></li>)}
          </ul>
        </nav>
        <nav aria-label="Help">
          <h2 className="s-footer__h">Help</h2>
          <ul>
            <li><Link to={to('/help/shipping')}>Shipping</Link></li>
            <li><Link to={to('/help/returns')}>Returns</Link></li>
            <li><Link to={to('/help/faq')}>Questions</Link></li>
            <li><Link to={to('/help/contact')}>Contact</Link></li>
            <li><Link to={to('/track')}>Track an order</Link></li>
          </ul>
        </nav>
        <nav aria-label="About this demo">
          <h2 className="s-footer__h">About this demo</h2>
          <ul>
            <li><Link to={to('/design')}>Design notes</Link></li>
            <li><Link to="/projects/admin">Store admin demo</Link></li>
            <li><Link to="/projects/email">Order email demo</Link></li>
            <li><Link to="/projects">All projects</Link></li>
          </ul>
        </nav>
      </div>
      <div className="s-wrap s-footer__base"><p className="s-xs s-muted">Alon Goods is fictional. Products, reviews and prices are made up for this demo. Stock photos, <Link to={`${to('/design')}`} className="s-link">see credits</Link>.</p></div>
    </footer>
  );
}
