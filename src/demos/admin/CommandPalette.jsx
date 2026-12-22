import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3, CornerDownLeft, Download, Keyboard, LayoutDashboard, LogOut, Moon, Package, Plus, Search, Settings, Tags, Users,
} from 'lucide-react';
import { useDialog } from './hooks';
import { useStore } from './useStore';
import { useTheme } from '../../context/useTheme';
import { exportOrders } from './exports';
import { to } from './paths';
import { peso, productLabel } from './format';

export default function CommandPalette({ onClose, onCreateOrder, onHelp }) {
  const ref = useDialog(onClose);
  const navigate = useNavigate();
  const { state, act } = useStore();
  const { toggleTheme } = useTheme();
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const listRef = useRef(null);

  const items = useMemo(() => {
    const go = (label, path, icon) => ({ group: 'Go to', label, icon, run: () => navigate(to(path)) });
    const pages = [
      go('Dashboard', '', LayoutDashboard), go('Orders', '/orders', Package), go('Products', '/products', Tags),
      go('Customers', '/customers', Users), go('Analytics', '/analytics', BarChart3), go('Settings', '/settings', Settings),
    ];
    const actions = [
      { group: 'Actions', label: 'Create order', icon: Plus, run: onCreateOrder },
      { group: 'Actions', label: 'Export orders as CSV', icon: Download, run: () => exportOrders(state.orders, state.customers) },
      { group: 'Actions', label: 'Switch light or dark theme', icon: Moon, run: toggleTheme },
      { group: 'Actions', label: 'Keyboard shortcuts', icon: Keyboard, run: onHelp },
      { group: 'Actions', label: 'Sign out', icon: LogOut, run: () => { act('auth/set', { value: false }); navigate(to('/login')); } },
    ];
    const q = query.trim().toLowerCase();
    if (!q) return [...pages, ...actions];

    const who = Object.fromEntries(state.customers.map(c => [c.id, c]));
    const orders = state.orders
      .filter(o => o.id.toLowerCase().includes(q) || who[o.customerId]?.name.toLowerCase().includes(q))
      .slice(0, 5)
      .map(o => ({ group: 'Orders', label: o.id, hint: `${who[o.customerId]?.name}, ${peso(o.total)}`, icon: Package, run: () => navigate(to(`/orders/${o.id}`)) }));
    const customers = state.customers
      .filter(c => c.name.toLowerCase().includes(q) || c.email.includes(q))
      .slice(0, 4)
      .map(c => ({ group: 'Customers', label: c.name, hint: c.email, icon: Users, run: () => navigate(to(`/customers/${c.id}`)) }));
    const products = state.products
      .filter(p => `${p.name} ${p.variant} ${p.sku}`.toLowerCase().includes(q))
      .slice(0, 4)
      .map(p => ({ group: 'Products', label: productLabel(p), hint: p.sku, icon: Tags, run: () => navigate(to(`/products?q=${encodeURIComponent(p.name)}`)) }));
    const matching = [...pages, ...actions].filter(i => i.label.toLowerCase().includes(q));
    return [...orders, ...customers, ...products, ...matching];
  }, [query, state.orders, state.customers, state.products, navigate, onCreateOrder, onHelp, toggleTheme, act]);

  const current = Math.min(index, Math.max(0, items.length - 1));

  const choose = item => { onClose(); item.run(); };

  const onKey = e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setIndex(Math.min(current + 1, items.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setIndex(Math.max(current - 1, 0)); }
    else if (e.key === 'Enter' && items[current]) { e.preventDefault(); choose(items[current]); }
  };

  // Keep the highlighted row in view while arrowing through the list.
  const scrollTo = node => { node?.scrollIntoView({ block: 'nearest' }); };

  let lastGroup = null;
  return (
    <div className="a-overlay a-overlay--palette" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} className="a-palette" role="dialog" aria-modal="true" aria-label="Command palette" tabIndex={-1}>
        <div className="a-palette__search">
          <Search size={18} aria-hidden="true" />
          <input
            data-autofocus
            role="combobox"
            aria-expanded="true"
            aria-controls="a-palette-list"
            aria-activedescendant={items[current] ? `a-opt-${current}` : undefined}
            placeholder="Search orders, customers, products, or type a command"
            value={query}
            onChange={e => { setQuery(e.target.value); setIndex(0); }}
            onKeyDown={onKey}
          />
          <kbd>Esc</kbd>
        </div>
        <ul className="a-palette__list" id="a-palette-list" role="listbox" ref={listRef}>
          {items.length === 0 && <li className="a-palette__empty">No matches for “{query}”.</li>}
          {items.map((item, i) => {
            const header = item.group !== lastGroup ? item.group : null;
            lastGroup = item.group;
            const Icon = item.icon;
            return (
              <li key={`${item.group}-${item.label}-${i}`} role="presentation">
                {header && <p className="a-palette__group">{header}</p>}
                <div
                  id={`a-opt-${i}`}
                  role="option"
                  aria-selected={i === current}
                  className="a-palette__item"
                  ref={i === current ? scrollTo : undefined}
                  onMouseMove={() => setIndex(i)}
                  onClick={() => choose(item)}
                >
                  <Icon size={17} aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.hint && <small>{item.hint}</small>}
                  {i === current && <CornerDownLeft size={14} aria-hidden="true" className="a-palette__enter" />}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
