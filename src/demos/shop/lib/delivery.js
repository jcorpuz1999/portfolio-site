/* Delivery dates. Shipping runs Monday to Saturday; Sundays do not count. */

export const startOfDay = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());

export function addBusinessDays(from, n) {
  const d = startOfDay(from);
  let left = n;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0) left -= 1;
  }
  return d;
}

export const METHODS = [
  { id: 'standard', label: 'Standard delivery', eta: '3 to 5 business days', days: [3, 5] },
  { id: 'express', label: 'Express delivery', eta: 'Next business day', days: [1, 1], fee: 250, metroOnly: true },
  { id: 'pickup', label: 'Studio pickup', eta: 'Ready in 24 hours', days: [1, 1], fee: 0 },
];

export const getMethod = id => METHODS.find(m => m.id === id) || METHODS[0];

const day = new Intl.DateTimeFormat('en-PH', { weekday: 'short', month: 'short', day: 'numeric' });
const short = new Intl.DateTimeFormat('en-PH', { month: 'short', day: 'numeric' });

export function deliveryRange(methodId, from) {
  const m = getMethod(methodId);
  return [addBusinessDays(from, m.days[0]), addBusinessDays(from, m.days[1])];
}

export function formatRange([a, b]) {
  return +a === +b ? day.format(a) : `${day.format(a)} to ${day.format(b)}`;
}

export const formatShort = d => short.format(d);
export const formatDay = d => day.format(d);

/* Metro Manila postal codes run 1000 to 1799. Everywhere else ships standard only. */
export const isMetro = (province, postal) =>
  province === 'Metro Manila' || (/^\d{4}$/.test(postal || '') && +postal >= 1000 && +postal <= 1799);
