import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Bell, ChartColumn, CircleHelp, LayoutDashboard, LogOut, Menu, Moon, Package, Plus, RefreshCw, Search, Settings, Sun, Tags, User, Users, X,
} from 'lucide-react';
import { useStore } from './useStore';
import { useTheme } from '../../context/useTheme';
import { Avatar, Button, IconButton, Modal, Popover, ToastHost } from './ui';
import { Mark } from './LoginPage';
import CommandPalette from './CommandPalette';
import CreateOrderDrawer from './CreateOrderDrawer';
import { relative } from './format';
import { NOW } from './data';
import { to } from './paths';
import PullToRefresh from '../../components/PullToRefresh';
import { triggerRefresh, useRefreshBusy } from '../../lib/ptr';
import { useMobileView } from '../../lib/useMobileView';
import { newDemoOrders } from './refresh';

const NAV = [
  { path: '', label: 'Dashboard', icon: LayoutDashboard, end: true, key: 'd' },
  { path: '/orders', label: 'Orders', icon: Package, key: 'o' },
  { path: '/products', label: 'Products', icon: Tags, key: 'p' },
  { path: '/customers', label: 'Customers', icon: Users, key: 'c' },
  { path: '/analytics', label: 'Analytics', icon: ChartColumn, key: 'a' },
  { path: '/settings', label: 'Settings', icon: Settings, key: 's' },
];

const SHORTCUTS = [
  ['Open the command palette', ['Ctrl', 'K']],
  ['Show this list', ['?']],
  ['Go to dashboard, orders, products, customers, analytics, settings', ['G', 'then D, O, P, C, A or S']],
  ['Close any window', ['Esc']],
];

function Notifications() {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const unread = state.notifications.filter(n => !n.read).length;
  return (
    <Popover
      className="a-pop--notifs"
      trigger={({ open, toggle }) => (
        <IconButton label={unread ? `Notifications, ${unread} unread` : 'Notifications'} icon={Bell} badge={unread || null} aria-haspopup="dialog" aria-expanded={open} onClick={toggle} />
      )}
    >
      {({ close }) => (
        <div className="a-notifs">
          <div className="a-notifs__head">
            <h2 className="a-h2">Notifications</h2>
            <button type="button" className="a-linkbtn" disabled={!unread} onClick={() => dispatch({ type: 'notif/readAll' })}>Mark all as read</button>
          </div>
          <ul>
            {state.notifications.map(n => (
              <li key={n.id}>
                <button
                  type="button"
                  className={`a-notif${n.read ? '' : ' a-notif--unread'}`}
                  onClick={() => { dispatch({ type: 'notif/read', id: n.id }); close(); navigate(to(n.to)); }}
                >
                  <span>{n.text}</span>
                  <small>{relative(n.ts, NOW)}</small>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Popover>
  );
}

function UserMenu() {
  const { act } = useStore();
  const navigate = useNavigate();
  return (
    <Popover
      trigger={({ open, toggle }) => (
        <button type="button" className="a-userbtn" aria-haspopup="menu" aria-expanded={open} aria-label="Account menu" onClick={toggle}>
          <Avatar name="Demo Admin" size={34} />
        </button>
      )}
    >
      {({ close }) => (
        <div className="a-account">
          <div className="a-account__who">
            <strong>Demo Admin</strong>
            <span>demo@alon.example</span>
          </div>
          <ul className="a-menu" role="menu">
            <li role="none"><Link role="menuitem" className="a-menu__item" to={to('/settings')} onClick={close}><User size={16} aria-hidden="true" />Account settings</Link></li>
            <li role="none"><Link role="menuitem" className="a-menu__item" to="/projects" onClick={close}><ArrowLeft size={16} aria-hidden="true" />Back to projects</Link></li>
            <li role="none">
              <button type="button" role="menuitem" className="a-menu__item" onClick={() => { close(); act('auth/set', { value: false }); navigate(to('/login')); }}>
                <LogOut size={16} aria-hidden="true" />Sign out
              </button>
            </li>
          </ul>
        </div>
      )}
    </Popover>
  );
}

function HelpModal({ onClose }) {
  return (
    <Modal title="Keyboard shortcuts" size="sm" onClose={onClose} footer={<Button variant="primary" data-autofocus onClick={onClose}>Done</Button>}>
      <dl className="a-shortcuts">
        {SHORTCUTS.map(([what, keys]) => (
          <div key={what}>
            <dt>{what}</dt>
            <dd>{keys.map(k => <kbd key={k}>{k}</kbd>)}</dd>
          </div>
        ))}
      </dl>
      <p className="a-hint">On a Mac, use Cmd instead of Ctrl. The sample data is generated fresh each time you reload.</p>
    </Modal>
  );
}

export default function Shell() {
  const { state, dispatch, toast } = useStore();
  const { theme, toggleTheme } = useTheme();
  const mobile = useMobileView();
  const refreshing = useRefreshBusy();
  const location = useLocation();
  const navigate = useNavigate();
  const [navOpen, setNavOpen] = useState(false);
  const [palette, setPalette] = useState(false);
  const [help, setHelp] = useState(false);
  const [create, setCreate] = useState(null);
  const mainRef = useRef(null);
  const gRef = useRef(0);
  const round = useRef(0);
  const arrived = useRef(0);

  // Pull to refresh (phone width) and the Refresh button (wider) both end up here.
  const refresh = async () => {
    await new Promise(resolve => { setTimeout(resolve, 450); });
    const orders = newDemoOrders(state, round.current);
    round.current += 1;
    arrived.current = orders.length;
    orders.forEach(o => dispatch({ type: 'order/create', ...o }));
  };
  const refreshed = () => {
    const n = arrived.current;
    if (n) toast(n === 1 ? '1 new order came in' : `${n} new orders came in`);
  };

  const openCreate = useCallback((opts = {}) => setCreate(opts), []);
  const openPalette = useCallback(() => setPalette(true), []);
  const openHelp = useCallback(() => setHelp(true), []);

  // Close the mobile menu when the page changes, and move focus to the content.
  const [lastPath, setLastPath] = useState(location.pathname);
  if (lastPath !== location.pathname) { setLastPath(location.pathname); setNavOpen(false); }

  useEffect(() => {
    const onKey = e => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette(p => !p); return; }
      if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '?') { setHelp(true); return; }
      const now = performance.now();
      if (e.key === 'g') { gRef.current = now; return; }
      if (gRef.current && now - gRef.current < 1400) {
        const hit = NAV.find(n => n.key === e.key.toLowerCase());
        gRef.current = 0;
        if (hit) navigate(to(hit.path));
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [navigate]);

  if (!state.authed) return <Navigate to={to('/login')} replace />;

  const newOrders = state.orders.filter(o => o.status === 'new').length;

  return (
    <div className="admin" data-density={state.settings.density}>
      <button type="button" className="a-skip" onClick={() => mainRef.current?.focus()}>Skip to content</button>

      <aside className="a-side" data-open={navOpen}>
        <div className="a-side__brand">
          <Mark />
          <div>
            <strong>{state.settings.storeName}</strong>
            <span>Admin</span>
          </div>
          <IconButton label="Close menu" icon={X} className="a-side__close" onClick={() => setNavOpen(false)} />
        </div>
        <nav aria-label="Main">
          <ul>
            {NAV.map(n => (
              <li key={n.path}>
                <NavLink to={to(n.path)} end={n.end} className="a-nav">
                  <n.icon size={19} aria-hidden="true" />
                  <span>{n.label}</span>
                  {n.path === '/orders' && newOrders > 0 && <span className="a-nav__count" aria-label={`${newOrders} new`}>{newOrders}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="a-side__foot">
          <Link to="/projects" className="a-nav"><ArrowLeft size={19} aria-hidden="true" /><span>Back to projects</span></Link>
        </div>
      </aside>
      {navOpen && <button type="button" className="a-scrim" aria-label="Close menu" onClick={() => setNavOpen(false)} />}

      <div className="a-col">
        {state.banner && (
          <div className="a-banner" role="note">
            <span>Demo store with made-up data. Changes stay in this tab and are gone when you reload.</span>
            <Link to="/projects">Back to projects</Link>
            <IconButton label="Dismiss notice" icon={X} onClick={() => dispatch({ type: 'banner/hide' })} />
          </div>
        )}
        <header className="a-top">
          <IconButton label="Open menu" icon={Menu} className="a-top__menu" onClick={() => setNavOpen(true)} />
          <button type="button" className="a-search" onClick={openPalette}>
            <Search size={17} aria-hidden="true" />
            <span>Search or jump to…</span>
            <kbd>Ctrl K</kbd>
          </button>
          <div className="a-top__right">
            <Button variant="primary" icon={Plus} className="a-top__create" onClick={() => openCreate()}>Create order</Button>
            {!mobile && (
              <IconButton
                label="Refresh data"
                icon={RefreshCw}
                aria-disabled={refreshing || undefined}
                onClick={() => { if (!refreshing) triggerRefresh(); }}
              />
            )}
            <Notifications />
            <IconButton label="Keyboard shortcuts and help" icon={CircleHelp} onClick={openHelp} />
            <IconButton label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} icon={theme === 'dark' ? Sun : Moon} onClick={toggleTheme} />
            <UserMenu />
          </div>
        </header>
        <main className="a-main" id="a-main" tabIndex={-1} ref={mainRef}>
          <Outlet context={{ openCreate }} />
        </main>
      </div>

      <ToastHost />
      <PullToRefresh
        onRefresh={refresh}
        onDone={refreshed}
        doneText="Orders updated"
        style={{ '--ptr-bg': 'var(--a-surface)', '--ptr-fg': 'var(--a-accent)', '--ptr-line': 'var(--a-line-strong)', '--ptr-shadow': 'var(--a-shadow)' }}
      />
      {palette && <CommandPalette onClose={() => setPalette(false)} onCreateOrder={() => openCreate()} onHelp={openHelp} />}
      {help && <HelpModal onClose={() => setHelp(false)} />}
      {create && <CreateOrderDrawer preselect={create.customerId} onClose={() => setCreate(null)} />}
    </div>
  );
}
