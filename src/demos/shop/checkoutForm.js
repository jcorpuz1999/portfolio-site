/* What checkout asks for, in what order, and how each answer is checked. */
import * as v from './lib/validate';
import { COD_LIMIT } from './lib/pricing';
import { isMetro } from './lib/delivery';

export const STEPS = ['Contact', 'Address', 'Delivery', 'Payment', 'Review'];

export const EMPTY = {
  email: '', name: '', phone: '',
  line1: '', line2: '', city: '', province: '', postal: '',
  delivery: 'standard', notes: '',
  pay: 'card', cardNumber: '', cardName: '', expiry: '', cvc: '',
};

/* Only these are remembered between visits. Card details never are. */
export const REMEMBERED = ['email', 'name', 'phone', 'line1', 'line2', 'city', 'province', 'postal'];

export const SAMPLE = {
  email: 'ana.reyes@example.com', name: 'Ana Reyes', phone: '0917 123 4567',
  line1: '123 Example Street, Barangay Sample', line2: 'Unit 4B', city: 'Quezon City', province: 'Metro Manila', postal: '1100',
};

export const TEST_CARD = { cardNumber: '4242 4242 4242 4242', cardName: 'Ana Reyes', expiry: '12 / 31', cvc: '123' };
export const DECLINE_CARD = '4000000000000002';

export const STEP_FIELDS = [
  ['email', 'name', 'phone'],
  ['line1', 'city', 'province', 'postal'],
  ['delivery'],
  ['pay', 'cardNumber', 'cardName', 'expiry', 'cvc'],
  [],
];

const req = (label, article) => v.required(label, article);

/** Every current problem, keyed by field. Empty when the form is fine. */
export function fieldErrors(f, { total, now }) {
  const e = {
    email: v.email(f.email),
    name: req('full name')(f.name),
    phone: v.phone(f.phone),
    line1: req('street address')(f.line1),
    city: req('city')(f.city),
    province: f.province ? '' : 'Choose your province.',
    postal: v.postal(f.postal),
  };
  if (f.delivery === 'express' && !isMetro(f.province, f.postal)) e.delivery = 'Express is only offered in Metro Manila. Pick another way to receive it.';
  if (f.pay === 'card') {
    e.cardNumber = v.cardNumber(f.cardNumber);
    e.cardName = req('name as it appears on the card', 'the')(f.cardName);
    e.expiry = v.expiry(f.expiry, now);
    e.cvc = v.cvc(f.cvc);
  }
  if (f.pay === 'cod' && total > COD_LIMIT) e.pay = 'Cash on delivery is for orders up to ₱10,000. Choose another way to pay.';
  return Object.fromEntries(Object.entries(e).filter(([, msg]) => msg));
}

export const stepHasErrors = (step, errors) => STEP_FIELDS[step].some(k => errors[k]);
