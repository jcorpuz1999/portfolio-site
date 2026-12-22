import { useMemo } from 'react';
import { Download } from 'lucide-react';
import { useStore } from '../useStore';
import { useRange } from '../useRange';
import RangeSelect from '../RangeSelect';
import { BarList, ChartCard, FunnelChart, Heatmap, StackedAreaChart, TimeChart } from '../charts';
import { SERIES } from '../chartUtils';
import { Button, PageHeader } from '../ui';
import { categorySeries, daily, funnel, heatmap, inRange, series, topCities, TRAFFIC } from '../analytics';
import { CATEGORIES } from '../data';
import { fmtDay, num, pct, peso, pesoCompact } from '../format';
import { downloadCSV } from '../download';

const pctAxis = v => `${(v * 100).toFixed(1)}%`;

export default function AnalyticsPage() {
  const { state, toast } = useStore();
  const { days, setDays, label } = useRange();
  const weekly = days > 90;

  const rows = useMemo(() => series(state.orders, days), [state.orders, days]);
  const dailyRows = useMemo(() => daily(state.orders, days), [state.orders, days]);
  const scoped = useMemo(() => inRange(state.orders, days), [state.orders, days]);
  const cats = useMemo(() => categorySeries(state.orders, state.products, CATEGORIES, days), [state.orders, state.products, days]);
  const grid = useMemo(() => heatmap(state.orders, days), [state.orders, days]);
  const cities = useMemo(() => topCities(scoped, state.customers), [scoped, state.customers]);

  const visitors = dailyRows.reduce((s, r) => s + r.visitors, 0);
  const orders = dailyRows.reduce((s, r) => s + r.orders, 0);
  const steps = funnel(visitors, orders);

  const traffic = TRAFFIC.map(t => ({
    key: t.name, label: t.name, value: Math.round(visitors * t.share),
    extra: `${pct((orders * t.orders) / (visitors * t.share || 1))} convert`,
  }));
  const cityItems = cities.map(c => ({ key: c.name, label: c.name, value: c.revenue }));

  const colHead = weekly ? 'Week of' : 'Date';
  const exportCSV = () => {
    downloadCSV(`analytics-${days}-days.csv`, [
      { label: 'Date', value: r => r.key }, { label: 'Visitors', value: r => r.visitors }, { label: 'Orders', value: r => r.orders },
      { label: 'Revenue (PHP)', value: r => r.revenue }, { label: 'Conversion rate', value: r => r.conv.toFixed(4) },
    ], dailyRows);
    toast('Exported daily analytics to CSV');
  };

  return (
    <>
      <PageHeader
        title="Analytics"
        subtitle={`Traffic, sales and shopper behaviour over the ${label}.`}
        actions={<><RangeSelect days={days} onChange={setDays} /><Button icon={Download} onClick={exportCSV}>Export CSV</Button></>}
      />

      <div className="a-grid a-grid--2">
        <ChartCard
          title="Visitors"
          subtitle={weekly ? 'Sessions per week' : 'Sessions per day'}
          table={{ caption: 'Visitors', columns: [{ label: colHead, value: r => fmtDay(r.date) }, { label: 'Visitors', align: 'right', value: r => num(r.visitors) }], rows }}
        >
          <TimeChart series={[{ key: 'v', label: 'Visitors', color: 'var(--c1)', rows: rows.map(r => ({ date: r.date, value: r.visitors })) }]} weekly={weekly} yFormat={num} valueFormat={num} height={230} label={`Visitors over the ${label}`} />
        </ChartCard>
        <ChartCard
          title="Conversion rate"
          subtitle="Share of visitors who placed an order"
          table={{ caption: 'Conversion rate', columns: [{ label: colHead, value: r => fmtDay(r.date) }, { label: 'Conversion', align: 'right', value: r => pct(r.conv, 2) }], rows }}
        >
          <TimeChart series={[{ key: 'c', label: 'Conversion rate', color: 'var(--c1)', rows: rows.map(r => ({ date: r.date, value: r.conv })) }]} area={false} weekly={weekly} yFormat={pctAxis} valueFormat={v => pct(v, 2)} height={230} label={`Conversion rate over the ${label}`} />
        </ChartCard>
      </div>

      <ChartCard
        title="Sales by category"
        subtitle={weekly ? 'Revenue per week, stacked' : 'Revenue per day, stacked'}
        legend={CATEGORIES.map((c, i) => ({ label: c, color: SERIES(i) }))}
        table={{ caption: 'Sales by category', columns: [{ label: colHead, value: r => fmtDay(r.date) }, ...CATEGORIES.map(c => ({ label: c, align: 'right', value: r => peso(r[c]) }))], rows: cats }}
      >
        <StackedAreaChart rows={cats} keys={CATEGORIES} height={280} weekly={weekly} yFormat={pesoCompact} valueFormat={peso} label={`Revenue by category over the ${label}`} />
      </ChartCard>

      <div className="a-grid a-grid--2">
        <ChartCard
          title="Shopping funnel"
          subtitle="Where visitors drop off on the way to an order"
          table={{ caption: 'Shopping funnel', columns: [{ label: 'Step', value: r => r.label }, { label: 'People', align: 'right', value: r => num(r.value) }], rows: steps }}
        >
          <FunnelChart steps={steps} />
        </ChartCard>
        <ChartCard
          title="Traffic sources"
          subtitle="Visitors by where they came from"
          table={{ caption: 'Traffic sources', columns: [{ label: 'Source', value: r => r.label }, { label: 'Visitors', align: 'right', value: r => num(r.value) }, { label: 'Conversion', align: 'right', value: r => r.extra.replace(' convert', '') }], rows: traffic }}
        >
          <BarList items={traffic} format={num} />
        </ChartCard>
      </div>

      <div className="a-grid a-grid--2">
        <ChartCard
          title="When people order"
          subtitle="Orders by weekday and hour"
          table={{ caption: 'Orders by weekday and hour', columns: [{ label: 'Weekday', value: r => r.day }, { label: 'Busiest hour', value: r => r.hour }, { label: 'Orders that day', align: 'right', value: r => num(r.total) }], rows: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => ({ day, hour: `${grid[i].indexOf(Math.max(...grid[i]))}:00`, total: grid[i].reduce((a, b) => a + b, 0) })) }}
        >
          <Heatmap grid={grid} label={`Orders by weekday and hour over the ${label}`} />
        </ChartCard>
        <ChartCard
          title="Top cities"
          subtitle="By revenue"
          table={{ caption: 'Top cities', columns: [{ label: 'City', value: r => r.label }, { label: 'Revenue', align: 'right', value: r => peso(r.value) }], rows: cityItems }}
        >
          <BarList items={cityItems} format={pesoCompact} />
        </ChartCard>
      </div>
    </>
  );
}
