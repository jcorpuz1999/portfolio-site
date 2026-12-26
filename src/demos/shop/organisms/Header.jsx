import RollingText from '../../../components/RollingText';
import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Heart, Menu, Moon, Search, ShoppingBag, Sun, X } from 'lucide-react';
import { useTheme } from '../../../context/useTheme';
import { useShop, useUi } from '../hooks';
import { CATEGORIES } from '../data';
import { to } from '../paths';
import Logo from '../atoms/Logo';
import SearchBox from '../molecules/SearchBox';

export default function Header() {
  const shop = useShop();
  const { registerCartIcon, openCart } = useUi();
  const { theme, toggleTheme } = useTheme();
  const loc = useLocation();
  const [menu, setMenu] = useState(false);
  const [find, setFind] = useState(false);
  const activeCat = loc.pathname === to('/shop') ? new URLSearchParams(loc.search).get('category') : null;
  const close = () => { setMenu(false); setFind(false); };

  const links = [
    { label: 'All products', to: to('/shop'), active: loc.pathname === to('/shop') && !activeCat },
    ...CATEGORIES.map(c => ({ label: c, to: `${to('/shop')}?category=${c}`, active: activeCat === c })),
    { label: 'Help', to: to('/help/shipping'), active: loc.pathname.startsWith(to('/help')) },
  ];

  return (
    <header className="s-header">
      <div className="s-wrap s-header__in">
        <button type="button" className="s-iconbtn s-header__burger" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} aria-controls="s-mobile-nav" onClick={() => { setMenu(m => !m); setFind(false); }}>
          {menu ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
        <Logo />
        <nav className="s-header__nav" aria-label="Shop">
          {links.map(l => (
            <Link key={l.label} to={l.to} className={l.active ? 'is-active' : ''} aria-current={l.active ? 'page' : undefined}>{l.label}</Link>
          ))}
        </nav>
        <div className="s-header__search"><SearchBox /></div>
        <div className="s-header__tools">
          <button type="button" className="s-iconbtn s-header__findbtn" aria-label="Search" aria-expanded={find} onClick={() => { setFind(f => !f); setMenu(false); }}>
            <Search size={21} aria-hidden="true" />
          </button>
          <NavLink to={to('/wishlist')} className="s-iconbtn s-header__wish" aria-label={`Wishlist${shop.wishlist.length ? `, ${shop.wishlist.length} saved` : ''}`}>
            <Heart size={21} aria-hidden="true" />
            {shop.wishlist.length > 0 && <span key={shop.wishlist.length} className="s-count s-count--soft">{shop.wishlist.length}</span>}
          </NavLink>
          <button type="button" className="s-iconbtn" aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} onClick={toggleTheme}>
            {theme === 'dark' ? <Sun size={21} aria-hidden="true" /> : <Moon size={21} aria-hidden="true" />}
          </button>
          <button type="button" ref={registerCartIcon} className="s-iconbtn s-header__cart" aria-label={`Open cart, ${shop.count} ${shop.count === 1 ? 'item' : 'items'}`} onClick={openCart}>
            <ShoppingBag size={22} aria-hidden="true" />
            {shop.count > 0 && <span className="s-count"><RollingText value={String(shop.count)} /></span>}
          </button>
        </div>
      </div>
      {find && <div className="s-header__panel s-header__panel--search"><div className="s-wrap"><SearchBox autoFocus onDone={close} /></div></div>}
      {menu && (
        <nav id="s-mobile-nav" className="s-header__panel" aria-label="Shop menu">
          <div className="s-wrap">
            {links.map(l => <Link key={l.label} to={l.to} onClick={close} className={l.active ? 'is-active' : ''}>{l.label}</Link>)}
            <Link to={to('/wishlist')} onClick={close}>Wishlist{shop.wishlist.length ? ` (${shop.wishlist.length})` : ''}</Link>
            <Link to={to('/track')} onClick={close}>Track an order</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
