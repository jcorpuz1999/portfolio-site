import { COUPONS, priceOrder } from '../../catalog';

export const FREE_SHIPPING_AT = 2000;
export const EXPRESS_FEE = 250;
export const MIN_FLAT_COUPON = 1500;
export const COD_LIMIT = 10000;

const round2 = n => Math.round(n * 100) / 100;

export function totalsFor(lines, code, method = 'standard') {
  const base = priceOrder(lines, code);
  const net = base.subtotal - base.discount;
  const shipping = method === 'express' ? EXPRESS_FEE : method === 'pickup' ? 0 : base.shipping;
  const total = net + shipping;
  return {
    subtotal: base.subtotal,
    discount: base.discount,
    shipping,
    total,
    vat: round2((total * 12) / 112),
    toFree: Math.max(0, FREE_SHIPPING_AT - net),
    freeShipping: shipping === 0 && method === 'standard',
  };
}

/** What a coupon would do right now, in words the shopper can use. */
export function checkCoupon(raw, subtotal) {
  const code = raw.trim().toUpperCase();
  if (!code) return { ok: false, message: 'Enter a code first.' };
  const rule = COUPONS[code];
  if (!rule) return { ok: false, message: 'That code is not valid. Try WELCOME10.' };
  if (rule.startsWith('flat:') && subtotal < MIN_FLAT_COUPON) {
    return { ok: false, message: `${code} needs ₱${MIN_FLAT_COUPON.toLocaleString('en-PH')} or more in your cart.` };
  }
  return { ok: true, code };
}

export const couponLabel = code => {
  const rule = COUPONS[code] || '';
  if (rule.startsWith('rate:')) return `${Math.round(Number(rule.slice(5)) * 100)}% off`;
  if (rule.startsWith('flat:')) return `₱${rule.slice(5)} off`;
  if (rule === 'ship') return 'Free standard shipping';
  return '';
};
