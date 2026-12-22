import { useMemo, useState } from 'react';
import { Link, useNavigate, useOutletContext, useSearchParams } from 'react-router-dom';
import { Download, Plus, Search, X } from 'lucide-react';
import { useStore } from '../useStore';
import { Button, ConfirmDialog, EmptyState, PageHeader, Pagination, SortHead, StatusPill, Tabs } from '../ui';
import { CHANNELS, NEXT_STATUS, STATUSES, STATUS_LABEL } from '../data';
import { fmtDay, fmtTime, peso, plural } from '../format';
import { exportOrders } from '../exports';
import { rowProps } from '../rowProps';
import { to } from '../paths';

const PER_PAGE = 12;

export default function OrdersPage() {
  const { state, act, toast } = useStore();
  const { openCreate } = useOutletContext();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || 'all';
  const channel = params.get('channel') || 'all';
  const q = params.get('q') || '';

  const [sort, setSort] = useState({ field: 'ts', dir: 'desc' });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(() => new Set());
  const [confirmCancel, setConfirmCancel] = useState(false);

  const who = useMemo(() => Object.fromEntries(state.customers.map(c => [c.id, c])), [state.customers]);

  const update = patch => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (!v || v === 'all') next.delete(k); else next.set(k, v);
    }
    setParams(next, { replace: true });
    setPage(1);
    setSelected(new Set());
  };

  const counts = useMemo(() => {
    const c = { all: state.orders.length };
    for (const o of state.orders) c[o.status] = (c[o.status] || 0) + 1;
    return c;
  }, [state.orders]);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = state.orders.filter(o =>
      (status === 'all' || o.status === status) &&
      (channel === 'all' || o.channel === channel) &&
      (!term || o.id.toLowerCase().includes(term) || who[o.customerId]?.name.toLowerCase().includes(term) || who[o.customerId]?.email.includes(term)));
    const dir = sort.dir === 'asc' ? 1 : -1;
    const key = {
      no: o => o.no, ts: o => o.ts, total: o => o.total, customer: o => who[o.customerId]?.name || '', status: o => STATUSES.indexOf(o.status),
    }[sort.field];
    return [...list].sort((a, b) => (key(a) > key(b) ? dir : key(a) < key(b) ? -dir : 0));
  }, [state.orders, status, channel, q, sort, who]);

  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const current = Math.min(page, pages);
  const visible = rows.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  const onSort = field => setSort(s => (s.field === field ? { field, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { field, dir: field === 'customer' ? 'asc' : 'desc' }));

  const allOnPage = visible.length > 0 && visible.every(o => selected.has(o.id));
  const toggleAll = () => setSelected(s => {
    const next = new Set(s);
    if (allOnPage) visible.forEach(o => next.delete(o.id)); else visible.forEach(o => next.add(o.id));
    return next;
  });
  const toggle = id => setSelected(s => { const next = new Set(s); if (next.has(id)) next.delete(id); else next.add(id); return next; });

  const chosen = state.orders.filter(o => selected.has(o.id));

  const moveTo = target => {
    const eligible = chosen.filter(o => NEXT_STATUS[o.status] === target);
    if (!eligible.length) { toast(`None of the selected orders can move to ${STATUS_LABEL[target].toLowerCase()} yet.`, { tone: 'bad' }); return; }
    act('order/status', { ids: eligible.map(o => o.id), status: target });
    toast(`${plural(eligible.length, 'order')} moved to ${STATUS_LABEL[target].toLowerCase()}`);
    setSelected(new Set());
  };

  const cancelChosen = () => {
    const eligible = chosen.filter(o => o.status === 'new' || o.status === 'packing');
    if (!eligible.length) { toast('Only new or packing orders can be cancelled.', { tone: 'bad' }); return; }
    act('order/status', { ids: eligible.map(o => o.id), status: 'cancelled' });
    toast(`${plural(eligible.length, 'order')} cancelled`);
    setSelected(new Set());
  };

  const tabs = [{ value: 'all', label: 'All', count: counts.all }, ...STATUSES.map(s => ({ value: s, label: STATUS_LABEL[s], count: counts[s] || 0 }))];
  const filtered = status !== 'all' || channel !== 'all' || q;

  return (
    <>
      <PageHeader
        title="Orders"
        subtitle={`${plural(rows.length, 'order')}${filtered ? ' match your filters' : ''}`}
        actions={
          <>
            <Button icon={Download} onClick={() => { exportOrders(rows, state.customers); toast(`Exported ${plural(rows.length, 'order')} to CSV`); }}>Export CSV</Button>
            <Button variant="primary" icon={Plus} onClick={() => openCreate()}>Create order</Button>
          </>
        }
      />

      <Tabs label="Order status" tabs={tabs} value={status} onChange={v => update({ status: v })} />

      <div className="a-toolbar">
        <label className="a-searchfield">
          <Search size={17} aria-hidden="true" />
          <span className="a-vh">Search orders</span>
          <input className="a-input" placeholder="Search by order number, name or email" value={q} onChange={e => update({ q: e.target.value })} />
          {q && <button type="button" aria-label="Clear search" onClick={() => update({ q: '' })}><X size={15} aria-hidden="true" /></button>}
        </label>
        <label>
          <span className="a-vh">Channel</span>
          <select className="a-select" value={channel} onChange={e => update({ channel: e.target.value })}>
            <option value="all">All channels</option>
            {CHANNELS.map(c => <option key={c}>{c}</option>)}
          </select>
        </label>
        {filtered && <Button variant="ghost" size="sm" onClick={() => update({ status: 'all', channel: 'all', q: '' })}>Clear filters</Button>}
      </div>

      {selected.size > 0 && (
        <div className="a-bulk" role="region" aria-label="Bulk actions">
          <strong>{selected.size} selected</strong>
          <Button size="sm" onClick={() => moveTo('packing')}>Start packing</Button>
          <Button size="sm" onClick={() => moveTo('shipped')}>Mark as shipped</Button>
          <Button size="sm" onClick={() => moveTo('delivered')}>Mark as delivered</Button>
          <Button size="sm" onClick={() => { exportOrders(chosen, state.customers, 'selected-orders.csv'); toast(`Exported ${plural(chosen.length, 'order')}`); }}>Export selected</Button>
          <Button size="sm" variant="danger" onClick={() => setConfirmCancel(true)}>Cancel orders</Button>
          <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>Clear</Button>
        </div>
      )}

      <div className="a-card">
        {visible.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No orders match"
            body="Try a different status, channel or search term."
            action={<Button onClick={() => update({ status: 'all', channel: 'all', q: '' })}>Clear filters</Button>}
          />
        ) : (
          <div className="a-tablewrap" tabIndex={0} role="region" aria-label="Orders">
            <table className="a-table">
              <thead>
                <tr>
                  <th scope="col" className="a-th--check"><input type="checkbox" aria-label="Select all orders on this page" checked={allOnPage} onChange={toggleAll} /></th>
                  <SortHead label="Order" field="no" sort={sort} onSort={onSort} />
                  <SortHead label="Placed" field="ts" sort={sort} onSort={onSort} />
                  <SortHead label="Customer" field="customer" sort={sort} onSort={onSort} />
                  <th scope="col">Channel</th>
                  <th scope="col">Payment</th>
                  <SortHead label="Total" field="total" sort={sort} onSort={onSort} align="right" />
                  <SortHead label="Status" field="status" sort={sort} onSort={onSort} />
                </tr>
              </thead>
              <tbody>
                {visible.map(o => {
                  const d = new Date(o.ts);
                  return (
                    <tr key={o.id} data-selected={selected.has(o.id)} {...rowProps(() => navigate(to(`/orders/${o.id}`)))}>
                      <td className="a-th--check"><input type="checkbox" aria-label={`Select ${o.id}`} checked={selected.has(o.id)} onChange={() => toggle(o.id)} /></td>
                      <td><Link to={to(`/orders/${o.id}`)} className="a-link">{o.id}</Link></td>
                      <td>{fmtDay(d)}<span className="a-muted a-inline"> {fmtTime(d)}</span></td>
                      <td>{who[o.customerId]?.name}</td>
                      <td className="a-muted">{o.channel}</td>
                      <td className="a-muted">{o.payment}</td>
                      <td className="a-td--right">{peso(o.total)}</td>
                      <td><StatusPill status={o.status} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={current} pages={pages} total={rows.length} perPage={PER_PAGE} onPage={setPage} />
      </div>

      {confirmCancel && (
        <ConfirmDialog
          danger
          title={`Cancel ${plural(selected.size, 'order')}?`}
          body="Only orders that are new or being packed can be cancelled. Others in your selection stay as they are."
          confirmLabel="Cancel orders"
          onConfirm={cancelChosen}
          onClose={() => setConfirmCancel(false)}
        />
      )}
    </>
  );
}
