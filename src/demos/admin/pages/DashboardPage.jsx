import { useMemo, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { Download, Plus, TriangleAlert } from 'lucide-react';
import { useStore } from '../useStore';
import { useRange } from '../useRange';
import RangeSelect from '../RangeSelect';
import RestockModal from '../RestockModal';
import { BarList, ChartCard, StatTile, TimeChart } from '../charts';
import { formatters } from '../chartUtils';
import { Button, Card, PageHeader, StatusPill } from '../ui';
import { inRange, kpis, series, statusCounts, topProducts } from '../analytics';
import Photo from '../../Photo';
import { NOW, STATUSES, STATUS_LABEL } from '../data';
import { fmtDay, num, peso, pesoCompact, productLabel, relative } from '../format';
import { downloadCSV } from '../download';
import { rowProps } from '../rowProps';
import { to } from '../paths';

export default function DashboardPage() {
  const { state } = useStore();
  const { openCreate } = useOutletContext();
  const navigate = useNavigate();
  const { days, setDays, label, compared } = useRange();
  const [restock, setRestock] = useState(null);

  const k = useMemo(() => kpis(state.orders, days), [state.orders, days]);
  const rows = useMemo(() => series(state.orders, days), [state.orders, days]);
  const prev = useMemo(() => series(state.orders, days, days), [state.orders, days]);
  const scoped = useMemo(() => inRange(state.orders, days), [state.orders, days]);
  const weekly = days > 90;

  const counts = statusCounts(scoped);
  const statusItems = STATUSES
    .map(s => ({ key: s, label: STATUS_LABEL[s], value: counts[s] || 0, to: `${to('/orders')}?status=${s}`, title: `${counts[s] || 0} ${STATUS_LABEL[s].toLowerCase()} orders. Open them.` }))
    .sort((a, b) => b.value - a.value);

  const products = topProducts(scoped, 6).map(p => ({
    key: `${p.name}${p.variant}`, label: p.name, sub: p.variant, thumb: p.img, value: p.revenue,
    extra: `${num(p.units)} sold`, to: `${to('/products')}?q=${encodeURIComponent(p.name)}`,
  }));

  const who = Object.fromEntries(state.customers.map(c => [c.id, c]));
  const recent = state.orders.slice(0, 7);
  const low = state.products.filter(p => p.status === 'active' && p.stock <= state.settings.lowStock).sort((a, b) => a.stock - b.stock).slice(0, 5);
  const waiting = state.orders.filter(o => o.status === 'new').length;

  const revenueSeries = [
    { key: 'cur', label: 'This period', color: 'var(--c1)', rows: rows.map(r => ({ date: r.date, value: r.revenue })) },
    { key: 'prev', label: 'Previous period', color: 'var(--c-prev)', dashed: true, rows: prev.map((r, i) => ({ date: rows[i].date, value: r.revenue, note: fmtDay(r.date) })) },
  ];

  const exportReport = () => downloadCSV(`sales-${days}-days.csv`, [
    { label: 'Date', value: r => r.key },
    { label: 'Orders', value: r => r.orders },
    { label: 'Revenue (PHP)', value: r => r.revenue },
    { label: 'Visitors', value: r => r.visitors },
    { label: 'Conversion rate', value: r => r.conv.toFixed(4) },
  ], rows);

  const tiles = [k.revenue, k.orders, k.aov, k.conv];

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={`How ${state.settings.storeName} did over the ${label}.`}
        actions={
          <>
            <RangeSelect days={days} onChange={setDays} />
            <Button icon={Download} onClick={exportReport}>Export report</Button>
          </>
        }
      />

      {waiting > 0 && (
        <div className="a-callout">
          <span><strong>{waiting} {waiting === 1 ? 'order is' : 'orders are'} waiting to be packed.</strong> Customers get a shipping email once you mark them as shipped.</span>
          <Button size="sm" to={`${to('/orders')}?status=new`}>Review orders</Button>
        </div>
      )}

      <div className="a-grid a-grid--kpis">
        {tiles.map(t => (
          <StatTile
            key={t.label}
            label={t.label}
            value={formatters[t.format](t.value)}
            delta={t.delta}
            rows={t.rows}
            valueKey={t.key}
            comparedTo={compared}
            to={`${to('/analytics')}?range=${days}`}
          />
        ))}
      </div>

      <div className="a-grid a-grid--2-1">
        <ChartCard
          title="Revenue"
          subtitle={weekly ? 'Per week, compared with the period before' : 'Per day, compared with the period before'}
          legend={[{ label: 'This period', color: 'var(--c1)' }, { label: 'Previous period', color: 'var(--c-prev)', dashed: true }]}
          table={{
            caption: 'Revenue by date',
            columns: [
              { label: weekly ? 'Week of' : 'Date', value: r => fmtDay(r.date) },
              { label: 'This period', align: 'right', value: r => peso(r.revenue) },
              { label: 'Previous period', align: 'right', value: r => peso(r.prev) },
            ],
            rows: rows.map((r, i) => ({ ...r, prev: prev[i].revenue })),
          }}
        >
          <TimeChart series={revenueSeries} weekly={weekly} yFormat={pesoCompact} valueFormat={peso} label={`Revenue over the ${label}, compared with the previous period`} />
        </ChartCard>

        <ChartCard
          title="Orders by status"
          subtitle={`${num(scoped.length)} orders placed. Select a status to open them.`}
          table={{ caption: 'Orders by status', columns: [{ label: 'Status', value: r => r.label }, { label: 'Orders', align: 'right', value: r => num(r.value) }], rows: statusItems }}
        >
          <BarList items={statusItems} format={num} />
        </ChartCard>
      </div>

      <div className="a-grid a-grid--2-1">
        <Card title="Recent orders" actions={<Button size="sm" to={to('/orders')}>View all orders</Button>} flush>
          <div className="a-tablewrap" tabIndex={0} role="region" aria-label="Recent orders">
            <table className="a-table">
              <thead>
                <tr><th scope="col">Order</th><th scope="col">Customer</th><th scope="col" className="a-th--right">Total</th><th scope="col">Status</th><th scope="col">Placed</th></tr>
              </thead>
              <tbody>
                {recent.map(o => (
                  <tr key={o.id} {...rowProps(() => navigate(to(`/orders/${o.id}`)))}>
                    <td><Link to={to(`/orders/${o.id}`)} className="a-link">{o.id}</Link></td>
                    <td>{who[o.customerId]?.name}</td>
                    <td className="a-td--right">{peso(o.total)}</td>
                    <td><StatusPill status={o.status} /></td>
                    <td className="a-muted">{relative(o.ts, NOW)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <ChartCard
          title="Top products"
          subtitle="By revenue"
          table={{ caption: 'Top products', columns: [{ label: 'Product', value: r => `${r.label}, ${r.sub}` }, { label: 'Units', align: 'right', value: r => r.extra }, { label: 'Revenue', align: 'right', value: r => peso(r.value) }], rows: products }}
        >
          <BarList items={products} format={pesoCompact} />
        </ChartCard>
      </div>

      <Card title="Low stock" subtitle={`Active products with ${state.settings.lowStock} or fewer in stock.`} flush>
        {low.length === 0 ? (
          <p className="a-body a-pad">Everything is stocked up.</p>
        ) : (
          <ul className="a-stocklist">
            {low.map(p => (
              <li key={p.id}>
                <Photo name={p.img} w={80} alt="" width={40} height={40} />
                <div>
                  <Link to={`${to('/products')}?q=${encodeURIComponent(p.name)}`} className="a-link">{productLabel(p)}</Link>
                  <span className="a-muted">{p.sku}</span>
                </div>
                <span className={`a-stock ${p.stock === 0 ? 'a-stock--out' : 'a-stock--low'}`}><TriangleAlert size={14} aria-hidden="true" />{p.stock === 0 ? 'Out of stock' : `${p.stock} left`}</span>
                <Button size="sm" icon={Plus} onClick={() => setRestock(p)}>Restock</Button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <p className="a-footnote">
        Want to try something? <button type="button" className="a-linkbtn" onClick={() => openCreate()}>Create an order</button> and watch these numbers move.
      </p>

      {restock && <RestockModal product={restock} onClose={() => setRestock(null)} />}
    </>
  );
}
