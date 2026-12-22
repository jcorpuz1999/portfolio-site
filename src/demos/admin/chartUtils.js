import { num, pct, peso } from './format';

export const SERIES = i => `var(--c${i + 1})`;

export const formatters = {
  peso: v => peso(v),
  num: v => num(v),
  pct: v => pct(v, 2),
};
