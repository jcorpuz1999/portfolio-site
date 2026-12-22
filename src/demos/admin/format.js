export const peso = (n, digits = 0) =>
  `${n < 0 ? '−' : ''}₱${Math.abs(n).toLocaleString('en-PH', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;

export function pesoCompact(n) {
  const a = Math.abs(n);
  const sign = n < 0 ? '−' : '';
  const trim = v => v.toFixed(v >= 100 ? 0 : v >= 10 ? 1 : 2).replace(/\.?0+$/, '');
  if (a >= 1e6) return `${sign}₱${trim(a / 1e6)}M`;
  if (a >= 1e3) return `${sign}₱${trim(a / 1e3)}K`;
  return peso(n);
}

export const num = n => Math.round(n).toLocaleString('en-PH');
export const numCompact = n => (n >= 1e3 ? `${(n / 1e3).toFixed(n >= 1e4 ? 0 : 1).replace(/\.0$/, '')}K` : String(Math.round(n)));
export const pct = (n, digits = 1) => `${(n * 100).toFixed(digits)}%`;

const dMonthDay = new Intl.DateTimeFormat('en-PH', { month: 'short', day: 'numeric' });
const dFull = new Intl.DateTimeFormat('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
const dTime = new Intl.DateTimeFormat('en-PH', { hour: 'numeric', minute: '2-digit' });
const dWeekday = new Intl.DateTimeFormat('en-PH', { weekday: 'short', month: 'short', day: 'numeric' });
const dMonth = new Intl.DateTimeFormat('en-PH', { month: 'short' });
const dMonthYear = new Intl.DateTimeFormat('en-PH', { month: 'short', year: '2-digit' });

export const fmtDay = d => dMonthDay.format(d);
export const fmtDate = d => dFull.format(d);
export const fmtTime = d => dTime.format(d);
export const fmtDateTime = d => `${dFull.format(d)}, ${dTime.format(d)}`;
export const fmtWeekday = d => dWeekday.format(d);
export const fmtMonth = d => dMonth.format(d);
export const fmtMonthYear = d => dMonthYear.format(d);

export function relative(ts, now) {
  const m = Math.round((now - ts) / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.round(h / 24);
  return d === 1 ? 'Yesterday' : `${d} days ago`;
}

export const initials = name =>
  name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();

export const plural = (n, one, many = `${one}s`) => `${num(n)} ${n === 1 ? one : many}`;

/* "Name, variant", without a dangling comma when there is no variant. */
export const productLabel = p => [p.name, p.variant].filter(Boolean).join(', ');
