/* Form checks. Each returns an error message, or '' when the value is fine. */

const digits = s => (s || '').replace(/\D/g, '');

export const required = (label, article = 'your') => v => ((v || '').trim() ? '' : `Enter ${article} ${label}.`);

export const email = v => {
  const s = (v || '').trim();
  if (!s) return 'Enter your email so we can send the receipt.';
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) ? '' : 'That email looks incomplete. It should look like name@example.com.';
};

export const phone = v => {
  const d = digits(v);
  if (!d) return 'Enter a mobile number so the courier can reach you.';
  const local = d.startsWith('63') ? `0${d.slice(2)}` : d;
  return /^09\d{9}$/.test(local) ? '' : 'Use a Philippine mobile number, like 0917 123 4567.';
};

export const postal = v => (/^\d{4}$/.test((v || '').trim()) ? '' : 'Postal codes in the Philippines have 4 digits.');

export function luhn(num) {
  const d = digits(num);
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2 === 1) { n *= 2; if (n > 9) n -= 9; }
    sum += n;
  }
  return d.length >= 13 && sum % 10 === 0;
}

export const cardNumber = v => {
  const d = digits(v);
  if (!d) return 'Enter your card number.';
  if (d.length < 13) return 'That card number is too short.';
  return luhn(d) ? '' : 'Check the card number. It does not look right.';
};

export function expiry(v, now) {
  const m = /^(\d{2})\s*\/\s*(\d{2})$/.exec((v || '').trim());
  if (!m) return 'Use the month and year, like 08/29.';
  const month = Number(m[1]);
  if (month < 1 || month > 12) return 'The month should be between 01 and 12.';
  const end = new Date(2000 + Number(m[2]), month, 1);
  return end > now ? '' : 'This card has expired.';
}

export const cvc = v => (/^\d{3,4}$/.test((v || '').trim()) ? '' : 'Enter the 3 digits on the back of the card.');

export const cardBrand = num => {
  const d = digits(num);
  if (/^4/.test(d)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'Mastercard';
  if (/^3[47]/.test(d)) return 'Amex';
  return '';
};

export const formatCard = v => {
  const d = digits(v).slice(0, 19);
  return d.replace(/(.{4})/g, '$1 ').trim();
};

export const formatExpiry = v => {
  const d = digits(v).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d;
};

export const formatPhone = v => {
  const d = digits(v).slice(0, 12);
  if (d.startsWith('63')) return `+${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5, 8)} ${d.slice(8)}`.trim();
  return [d.slice(0, 4), d.slice(4, 7), d.slice(7, 11)].filter(Boolean).join(' ');
};

export const PROVINCES = [
  'Metro Manila', 'Cavite', 'Laguna', 'Rizal', 'Bulacan', 'Batangas', 'Pampanga', 'Cebu', 'Davao del Sur', 'Iloilo',
  'Negros Occidental', 'Pangasinan', 'Benguet', 'Misamis Oriental', 'Albay', 'Leyte', 'Zambales', 'Quezon', 'Bataan', 'Tarlac',
];
