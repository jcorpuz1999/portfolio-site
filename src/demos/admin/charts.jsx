import RollingText from '../../components/RollingText';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, ChartColumn, Table2 } from 'lucide-react';
import {
  area, bisector, curveMonotoneX, line, max, scaleLinear, scaleTime, stack,
} from 'd3';
import { useInView, useSize } from './hooks';
import { fmtDay, fmtMonth, fmtWeekday, num, pct, peso, pesoCompact } from './format';
import { SERIES } from './chartUtils';
import Photo from '../Photo';

/*
 * Charts are drawn with d3 (scales, shapes, stacking) and rendered by React,
 * so hover, keyboard and theming all stay in one place.
 * Colors come from CSS variables (--c1 to --c6, --f1 to --f5) defined per theme in admin.css.
 */

const nearest = bisector(d => d).center;

/*
 * Entrance animations: a chart sits still until it is at least a fifth on screen,
 * then plays once. The CSS for it lives in admin.css under "Chart entrance".
 */
const revealClass = seen => (seen ? 'a-reveal is-in' : 'a-reveal');

function Reveal({ children }) {
  const [ref, seen] = useInView();
  return <div ref={ref} className={revealClass(seen)}>{children}</div>;
}

const windowKey = dates => `${dates.length}:${+dates[0]}:${+dates[dates.length - 1]}`;

/* ---------- Card with a chart / table switch ---------- */

export function ChartCard({ title, subtitle, legend, table, children, className = '', actions }) {
  const [view, setView] = useState('chart');
  return (
    <section className={`a-card ${className}`}>
      <header className="a-card__head">
        <div>
          <h2 className="a-h2">{title}</h2>
          {subtitle && <p className="a-sub">{subtitle}</p>}
        </div>
        <div className="a-card__actions">
          {actions}
          {table && (
            <div className="a-seg a-seg--icons" role="group" aria-label={`${title} view`}>
              <button type="button" aria-pressed={view === 'chart'} aria-label="Chart view" title="Chart view" onClick={() => setView('chart')}>
                <ChartColumn size={16} aria-hidden="true" />
              </button>
              <button type="button" aria-pressed={view === 'table'} aria-label="Table view" title="Table view" onClick={() => setView('table')}>
                <Table2 size={16} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </header>
      <div className="a-card__body">
        {view === 'chart' ? (
          <>
            {legend && legend.length > 1 && <Legend items={legend} />}
            {children}
          </>
        ) : (
          <DataTable {...table} />
        )}
      </div>
    </section>
  );
}

export function Legend({ items }) {
  return (
    <ul className="a-legend">
      {items.map(i => (
        <li key={i.label}>
          <span className={`a-legend__swatch${i.dashed ? ' a-legend__swatch--dashed' : ''}`} style={{ '--sw': i.color }} aria-hidden="true" />
          {i.label}
        </li>
      ))}
    </ul>
  );
}

function DataTable({ columns, rows, caption }) {
  return (
    <div className="a-tablewrap a-tablewrap--chart" tabIndex={0} role="region" aria-label={caption || 'Chart data'}>
      <table className="a-table a-table--compact">
        <thead>
          <tr>{columns.map(c => <th key={c.label} scope="col" className={c.align === 'right' ? 'a-th--right' : ''}>{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {columns.map(c => <td key={c.label} className={c.align === 'right' ? 'a-td--right' : ''}>{c.value(r)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Shared plot frame for time charts ---------- */

function Frame({ height = 260, dates, yMax, yFormat, xFormat = fmtDay, marks, hoverMarks, tooltip, reference = [], label }) {
  const [ref, { w }] = useSize();
  const [hover, setHover] = useState(null);
  const m = { top: 14, right: 16, bottom: 28, left: 54 };
  const iw = Math.max(0, w - m.left - m.right);
  const ih = height - m.top - m.bottom;

  const x = scaleTime().domain([dates[0], dates[dates.length - 1]]).range([0, iw]);
  const y = scaleLinear().domain([0, yMax || 1]).nice(4).range([ih, 0]);

  const onMove = e => {
    const box = e.currentTarget.getBoundingClientRect();
    setHover(nearest(dates, x.invert(e.clientX - box.left)));
  };

  const tip = hover != null ? tooltip(hover) : null;
  const tipX = hover != null ? m.left + x(dates[hover]) : 0;
  const flip = hover != null && tipX > w * 0.58;

  return (
    <Reveal>
      <div className="a-plot" ref={ref} style={{ height }}>
        {w > 0 && (
          <svg width={w} height={height} role="img" aria-label={label} onPointerLeave={() => setHover(null)}>
            <g transform={`translate(${m.left},${m.top})`}>
              {y.ticks(4).map(t => (
                <g key={t} transform={`translate(0,${y(t)})`}>
                  <line x2={iw} className={t === 0 ? 'a-axis' : 'a-gridline'} />
                  <text x={-10} dy="0.32em" textAnchor="end" className="a-tick">{yFormat(t)}</text>
                </g>
              ))}
              {x.ticks(Math.max(2, Math.floor(iw / 96))).map(t => (
                <text key={+t} x={x(t)} y={ih + 19} textAnchor="middle" className="a-tick">{xFormat(t)}</text>
              ))}

              {marks({ x, y, iw, ih })}

              {reference.map(r => (
                <g key={r.label} transform={`translate(0,${y(r.value)})`}>
                  <line x2={iw} className="a-ref" />
                  <text x={iw} y={-6} textAnchor="end" className="a-tick a-tick--ref">{r.label}</text>
                </g>
              ))}

              {hover != null && (
                <g pointerEvents="none">
                  <line x1={x(dates[hover])} x2={x(dates[hover])} y1={0} y2={ih} className="a-cross" />
                  {hoverMarks?.(hover, { x, y })}
                </g>
              )}
              <rect width={iw} height={ih} fill="transparent" onPointerMove={onMove} onPointerDown={onMove} style={{ touchAction: 'pan-y' }} />
            </g>
          </svg>
        )}
        {tip && (
          <div className="a-tip" style={{ left: tipX, top: m.top + 6, transform: `translateX(${flip ? 'calc(-100% - 14px)' : '14px'})` }} role="presentation">
            <p className="a-tip__title">{tip.title}</p>
            {tip.rows.map(r => (
              <p key={r.label} className="a-tip__row">
                <span className="a-tip__swatch" style={{ '--sw': r.color }} aria-hidden="true" />
                <span>{r.label}</span>
                <strong>{r.value}</strong>
              </p>
            ))}
            {tip.total && <p className="a-tip__row a-tip__row--total"><span>Total</span><strong>{tip.total}</strong></p>}
          </div>
        )}
      </div>
    </Reveal>
  );
}

/* ---------- Line / area ---------- */

export function TimeChart({ series, area: filled = true, height, yFormat, valueFormat, xFormat, weekly, reference, label }) {
  const dates = series[0].rows.map(r => r.date);
  const yMax = max(series.flatMap(s => s.rows.map(r => r.value))) * 1.05;
  const sig = windowKey(dates);
  return (
    <Frame
      height={height}
      dates={dates}
      yMax={yMax}
      yFormat={yFormat}
      xFormat={xFormat}
      reference={reference}
      label={label}
      marks={({ x, y, ih }) => series.map((s, si) => {
        const ln = line().x(r => x(r.date)).y(r => y(r.value)).curve(curveMonotoneX);
        const ar = area().x(r => x(r.date)).y0(ih).y1(r => y(r.value)).curve(curveMonotoneX);
        return (
          <g key={`${s.key}:${sig}`}>
            {filled && si === 0 && <path className="a-areafill" d={ar(s.rows)} fill={s.color} fillOpacity={0.1} />}
            <path
              className={s.dashed ? 'a-linefade' : 'a-line'}
              pathLength={s.dashed ? undefined : 1}
              d={ln(s.rows)}
              fill="none"
              stroke={s.color}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeDasharray={s.dashed ? '6 4' : undefined}
            />
          </g>
        );
      })}
      hoverMarks={(i, { x, y }) => series.map(s => (
        <circle key={s.key} cx={x(s.rows[i].date)} cy={y(s.rows[i].value)} r={4.5} fill={s.color} className="a-dot" />
      ))}
      tooltip={i => ({
        title: weekly ? `Week of ${fmtDay(dates[i])}` : fmtWeekday(dates[i]),
        rows: series.map(s => ({ label: s.label + (s.rows[i].note ? ` (${s.rows[i].note})` : ''), color: s.color, value: valueFormat(s.rows[i].value) })),
      })}
    />
  );
}

/* ---------- Stacked area ---------- */

export function StackedAreaChart({ rows, keys, height, valueFormat, yFormat, weekly, label }) {
  const layers = stack().keys(keys)(rows);
  const dates = rows.map(r => r.date);
  const yMax = max(layers[layers.length - 1], d => d[1]) * 1.05;
  const sig = windowKey(dates);
  return (
    <Frame
      height={height}
      dates={dates}
      yMax={yMax}
      yFormat={yFormat}
      label={label}
      marks={({ x, y }) => (
        <g className="a-stackrise" key={sig}>
          {layers.map((layer, i) => {
            const ar = area().x(d => x(d.data.date)).y0(d => y(d[0])).y1(d => y(d[1])).curve(curveMonotoneX);
            return <path key={layer.key} d={ar(layer)} fill={SERIES(i)} fillOpacity={0.88} className="a-stackpath" />;
          })}
        </g>
      )}
      tooltip={i => ({
        title: weekly ? `Week of ${fmtDay(dates[i])}` : fmtWeekday(dates[i]),
        rows: keys.map((k, ki) => ({ label: k, color: SERIES(ki), value: valueFormat(rows[i][k]) })).reverse(),
        total: valueFormat(keys.reduce((s, k) => s + rows[i][k], 0)),
      })}
    />
  );
}

/* ---------- Ranked horizontal bars ---------- */

export function BarList({ items, format, color = 'var(--c1)', ramp }) {
  const top = max(items, d => d.value) || 1;
  const stacked = items.some(d => d.thumb);
  const [ref, seen] = useInView();
  return (
    <ul ref={ref} className={`${stacked ? 'a-bars a-bars--stacked' : 'a-bars'} ${revealClass(seen)}`}>
      {items.map((d, i) => {
        const inner = (
          <>
            <span className="a-bars__label">
              {d.thumb && <Photo name={d.thumb} w={56} alt="" width={28} height={28} />}
              <span>{d.label}{d.sub && <small>{d.sub}</small>}</span>
            </span>
            <span className="a-bars__track" aria-hidden="true">
              <span className="a-bars__fill" style={{ width: `${Math.max(1.5, (d.value / top) * 100)}%`, background: ramp ? ramp[i] : color, '--i': i }} />
            </span>
            <span className="a-bars__value">{format(d.value)}{d.extra && <small>{d.extra}</small>}</span>
          </>
        );
        return (
          <li key={d.key ?? d.label}>
            {d.to ? <Link to={d.to} className="a-bars__row" title={d.title}>{inner}</Link> : <div className="a-bars__row" title={d.title}>{inner}</div>}
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- Funnel ---------- */

export function FunnelChart({ steps }) {
  const top = steps[0].value || 1;
  const [ref, seen] = useInView();
  return (
    <ol ref={ref} className={`a-funnel ${revealClass(seen)}`}>
      {steps.map((s, i) => (
        <li key={s.label} className="a-funnel__row" title={`${s.label}: ${num(s.value)}`}>
          <span className="a-funnel__label">{s.label}</span>
          <span className="a-funnel__track" aria-hidden="true">
            <span className="a-funnel__fill" style={{ width: `${Math.max(1.5, (s.value / top) * 100)}%`, background: `var(--f${i + 1})`, '--i': i * 1.4 }} />
          </span>
          <span className="a-funnel__value">
            {num(s.value)}
            <small>{i === 0 ? 'of all visits' : `${pct(s.value / steps[i - 1].value)} of previous`}</small>
          </span>
        </li>
      ))}
    </ol>
  );
}

/* ---------- Columns (spend per month) ---------- */

export function ColumnChart({ data, height = 200, label }) {
  const [ref, { w }] = useSize();
  const [hover, setHover] = useState(null);
  const m = { top: 12, right: 8, bottom: 26, left: 48 };
  const iw = Math.max(0, w - m.left - m.right);
  const ih = height - m.top - m.bottom;
  const y = scaleLinear().domain([0, max(data, d => d.value) || 1]).nice(3).range([ih, 0]);
  const step = iw / data.length;
  const bw = Math.min(24, step * 0.6);
  const bar = (cx, top, bottom) => {
    const r = Math.min(4, (bottom - top) / 2);
    const l = cx - bw / 2, rr = cx + bw / 2;
    return `M${l},${bottom}V${top + r}Q${l},${top} ${l + r},${top}H${rr - r}Q${rr},${top} ${rr},${top + r}V${bottom}Z`;
  };

  return (
    <Reveal>
      <div className="a-plot" ref={ref} style={{ height }}>
        {w > 0 && (
          <svg width={w} height={height} role="img" aria-label={label} onPointerLeave={() => setHover(null)}>
            <g transform={`translate(${m.left},${m.top})`}>
              {y.ticks(3).map(t => (
                <g key={t} transform={`translate(0,${y(t)})`}>
                  <line x2={iw} className={t === 0 ? 'a-axis' : 'a-gridline'} />
                  <text x={-8} dy="0.32em" textAnchor="end" className="a-tick">{pesoCompact(t)}</text>
                </g>
              ))}
              {data.map((d, i) => {
                const cx = step * i + step / 2;
                const active = hover === i;
                return (
                  <g key={d.key} onPointerEnter={() => setHover(i)} onPointerMove={() => setHover(i)}>
                    <rect x={step * i} y={0} width={step} height={ih} fill="transparent" />
                    {d.value > 0 && <path className="a-colbar" style={{ '--i': i }} d={bar(cx, y(d.value), ih)} fill="var(--c1)" opacity={hover == null || active ? 1 : 0.45} />}
                    <text x={cx} y={ih + 18} textAnchor="middle" className="a-tick">{fmtMonth(d.date)}</text>
                  </g>
                );
              })}
            </g>
          </svg>
        )}
        {hover != null && (
          <div className="a-tip" style={{ left: m.left + step * hover + step / 2, top: 0, transform: 'translateX(-50%)' }} role="presentation">
            <p className="a-tip__title">{fmtMonth(data[hover].date)} {data[hover].date.getFullYear()}</p>
            <p className="a-tip__row"><span>Spent</span><strong>{peso(data[hover].value)}</strong></p>
          </div>
        )}
      </div>
    </Reveal>
  );
}

/* ---------- Heatmap (weekday by hour) ---------- */

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const hourLabel = h => `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? 'am' : 'pm'}`;

export function Heatmap({ grid, label }) {
  const [ref, { w }] = useSize();
  const [hover, setHover] = useState(null);
  const top = max(grid.flat()) || 1;
  const left = 40;
  const cw = Math.max(0, (w - left) / 24);
  const rh = 24;
  const height = 7 * rh + 28;
  return (
    <Reveal>
      <div className="a-plot" ref={ref} style={{ height: height + 34 }}>
        {w > 0 && (
          <svg width={w} height={height} role="img" aria-label={label} onPointerLeave={() => setHover(null)}>
            {DAYS.map((d, r) => (
              <g key={d} transform={`translate(0,${r * rh})`}>
                <text x={0} y={rh / 2} dy="0.32em" className="a-tick">{d}</text>
                {grid[r].map((v, c) => (
                  <rect
                    key={c}
                    x={left + c * cw + 1}
                    y={1}
                    width={Math.max(0, cw - 2)}
                    height={rh - 2}
                    rx={3}
                    fill="var(--c1)"
                    fillOpacity={v === 0 ? 0.05 : 0.14 + 0.86 * (v / top)}
                    className={hover && hover.r === r && hover.c === c ? 'a-cell a-cell--on' : 'a-cell'}
                  style={{ '--d': `${c * 14 + r * 26}ms` }}
                    onPointerEnter={() => setHover({ r, c })}
                    onPointerMove={() => setHover({ r, c })}
                  />
                ))}
              </g>
            ))}
            {[0, 3, 6, 9, 12, 15, 18, 21].map(h => (
              <text key={h} x={left + h * cw + cw / 2} y={7 * rh + 18} textAnchor="middle" className="a-tick">{hourLabel(h)}</text>
            ))}
          </svg>
        )}
        <div className="a-heatlegend" aria-hidden="true">
          <span>Fewer orders</span>
          <span className="a-heatlegend__ramp" />
          <span>More orders</span>
        </div>
        {hover && (
          <div className="a-tip" style={{ left: left + hover.c * cw + cw / 2, top: hover.r * rh - 6, transform: `translate(${hover.c > 14 ? 'calc(-100% - 8px)' : '8px'}, -100%)` }} role="presentation">
            <p className="a-tip__title">{DAYS[hover.r]}, {hourLabel(hover.c)}</p>
            <p className="a-tip__row"><span>Orders</span><strong>{grid[hover.r][hover.c]}</strong></p>
          </div>
        )}
      </div>
    </Reveal>
  );
}

/* ---------- Sparkline and stat tile ---------- */

export function Sparkline({ values }) {
  const [ref, seen] = useInView();
  if (values.length < 2) return null;
  const lo = Math.min(...values), hi = Math.max(...values);
  const span = hi - lo || 1;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * 100, 100 - ((v - lo) / span) * 86 - 7]);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(2)},${p[1].toFixed(2)}`).join('');
  const last = pts[pts.length - 1];
  return (
    <span ref={ref} className={`a-spark ${revealClass(seen)}`} aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d={d} fill="none" stroke="var(--c1)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      </svg>
      <i style={{ top: `${last[1]}%` }} />
    </span>
  );
}

export function StatTile({ label, value, delta, rows, valueKey, to, comparedTo }) {
  const up = delta >= 0;
  const Arrow = up ? ArrowUp : ArrowDown;
  const body = (
    <>
      <span className="a-stat__label">{label}</span>
      <span className="a-stat__value"><RollingText value={String(value)} onLoad /></span>
      <span className={`a-stat__delta a-stat__delta--${up ? 'up' : 'down'}`}>
        <Arrow size={14} aria-hidden="true" />
        <b><RollingText value={`${up ? '+' : '−'}${Math.abs(delta * 100).toFixed(1)}%`} onLoad /></b>
        <span>vs {comparedTo}</span>
      </span>
      <Sparkline values={rows.map(r => r[valueKey])} />
    </>
  );
  return to ? <Link to={to} className="a-stat">{body}</Link> : <div className="a-stat">{body}</div>;
}
