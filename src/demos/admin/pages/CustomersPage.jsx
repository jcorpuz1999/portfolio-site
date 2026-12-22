import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Download, Plus, Search, Users, X } from 'lucide-react';
import { useStore } from '../useStore';
import { Avatar, Badge, Button, Drawer, EmptyState, Field, PageHeader, Pagination, SortHead, Tabs } from '../ui';
import { customerStats } from '../analytics';
import { fmtDate, num, peso, plural } from '../format';
import { downloadCSV } from '../download';
import { rowProps } from '../rowProps';
import { to } from '../paths';

const PER_PAGE = 12;
const TONE = { VIP: 'accent', Returning: 'neutral', New: 'info' };

function AddCustomerDrawer({ onClose }) {
  const { act, toast } = useStore();
  const [form, setForm] = useState({ name: '', email: '', city: 'Quezon City' });
  const [errors, setErrors] = useState({});
  const save = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Enter a name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.';
    setErrors(next);
    if (Object.keys(next).length) return;
    act('customer/add', { name: form.name.trim(), email: form.email.trim(), city: form.city.trim() || 'Manila' });
    toast(`Added ${form.name.trim()}`);
    onClose();
  };
  return (
    <Drawer title="Add customer" onClose={onClose} footer={<><Button onClick={onClose}>Cancel</Button><Button variant="primary" onClick={save}>Add customer</Button></>}>
      <div className="a-form">
        <Field label="Full name" error={errors.name}>{(id, aria) => <input id={id} {...aria} data-autofocus className="a-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />}</Field>
        <Field label="Email" error={errors.email}>{(id, aria) => <input id={id} {...aria} type="email" className="a-input" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />}</Field>
        <Field label="City">{id => <input id={id} className="a-input" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />}</Field>
      </div>
    </Drawer>
  );
}

export default function CustomersPage() {
  const { state, toast } = useStore();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const [segment, setSegment] = useState('all');
  const [sort, setSort] = useState({ field: 'spent', dir: 'desc' });
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState(false);

  const stats = useMemo(() => customerStats(state.orders, state.customers), [state.orders, state.customers]);
  const all = useMemo(() => state.customers.map(c => ({ ...c, ...stats[c.id] })), [state.customers, stats]);
  const counts = useMemo(() => {
    const c = { all: all.length, VIP: 0, Returning: 0, New: 0 };
    for (const x of all) c[x.segment] += 1;
    return c;
  }, [all]);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = all.filter(c => (segment === 'all' || c.segment === segment) && (!term || `${c.name} ${c.email} ${c.city}`.toLowerCase().includes(term)));
    const dir = sort.dir === 'asc' ? 1 : -1;
    const key = { name: c => c.name, city: c => c.city, orders: c => c.orders, spent: c => c.spent, last: c => c.last }[sort.field];
    return [...list].sort((a, b) => (key(a) > key(b) ? dir : key(a) < key(b) ? -dir : 0));
  }, [all, segment, q, sort]);

  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const current = Math.min(page, pages);
  const visible = rows.slice((current - 1) * PER_PAGE, current * PER_PAGE);
  const onSort = field => setSort(s => (s.field === field ? { field, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { field, dir: field === 'name' || field === 'city' ? 'asc' : 'desc' }));
  const search = value => { const next = new URLSearchParams(params); if (value) next.set('q', value); else next.delete('q'); setParams(next, { replace: true }); setPage(1); };

  const exportCSV = () => {
    downloadCSV('customers.csv', [
      { label: 'Name', value: c => c.name }, { label: 'Email', value: c => c.email }, { label: 'City', value: c => c.city },
      { label: 'Orders', value: c => c.orders }, { label: 'Spent (PHP)', value: c => c.spent }, { label: 'Segment', value: c => c.segment },
    ], rows);
    toast(`Exported ${plural(rows.length, 'customer')} to CSV`);
  };

  return (
    <>
      <PageHeader
        title="Customers"
        subtitle={`${plural(rows.length, 'customer')}${q || segment !== 'all' ? ' match your filters' : ''}`}
        actions={<><Button icon={Download} onClick={exportCSV}>Export CSV</Button><Button variant="primary" icon={Plus} onClick={() => setAdding(true)}>Add customer</Button></>}
      />
      <Tabs
        label="Customer segment"
        value={segment}
        onChange={v => { setSegment(v); setPage(1); }}
        tabs={[{ value: 'all', label: 'All', count: counts.all }, { value: 'New', label: 'New', count: counts.New }, { value: 'Returning', label: 'Returning', count: counts.Returning }, { value: 'VIP', label: 'VIP', count: counts.VIP }]}
      />
      <div className="a-toolbar">
        <label className="a-searchfield">
          <Search size={17} aria-hidden="true" />
          <span className="a-vh">Search customers</span>
          <input className="a-input" placeholder="Search by name, email or city" value={q} onChange={e => search(e.target.value)} />
          {q && <button type="button" aria-label="Clear search" onClick={() => search('')}><X size={15} aria-hidden="true" /></button>}
        </label>
      </div>
      <p className="a-hint a-hint--row">New: one order. Returning: two or three. VIP: four or more, or ₱15,000 spent.</p>

      <div className="a-card">
        {visible.length === 0 ? (
          <EmptyState icon={Users} title="No customers match" body="Try a different segment or search." action={<Button onClick={() => { setSegment('all'); search(''); }}>Clear filters</Button>} />
        ) : (
          <div className="a-tablewrap" tabIndex={0} role="region" aria-label="Customers">
            <table className="a-table">
              <thead>
                <tr>
                  <SortHead label="Customer" field="name" sort={sort} onSort={onSort} />
                  <SortHead label="City" field="city" sort={sort} onSort={onSort} />
                  <SortHead label="Orders" field="orders" sort={sort} onSort={onSort} align="right" />
                  <SortHead label="Total spent" field="spent" sort={sort} onSort={onSort} align="right" />
                  <SortHead label="Last order" field="last" sort={sort} onSort={onSort} />
                  <th scope="col">Segment</th>
                </tr>
              </thead>
              <tbody>
                {visible.map(c => (
                  <tr key={c.id} {...rowProps(() => navigate(to(`/customers/${c.id}`)))}>
                    <td>
                      <div className="a-prod">
                        <Avatar name={c.name} />
                        <div><Link to={to(`/customers/${c.id}`)} className="a-link">{c.name}</Link><span className="a-muted">{c.email}</span></div>
                      </div>
                    </td>
                    <td>{c.city}</td>
                    <td className="a-td--right">{num(c.orders)}</td>
                    <td className="a-td--right">{peso(c.spent)}</td>
                    <td className="a-muted">{c.last ? fmtDate(new Date(c.last)) : 'No orders yet'}</td>
                    <td><Badge tone={TONE[c.segment]}>{c.segment}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={current} pages={pages} total={rows.length} perPage={PER_PAGE} onPage={setPage} />
      </div>
      {adding && <AddCustomerDrawer onClose={() => setAdding(false)} />}
    </>
  );
}
