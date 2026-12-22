import { useSearchParams } from 'react-router-dom';
import { RANGES } from './analytics';

/* The date range lives in the URL (?range=90) so a link keeps it. */
export function useRange() {
  const [params, setParams] = useSearchParams();
  const raw = Number(params.get('range'));
  const days = RANGES.some(r => r.value === raw) ? raw : 30;
  const setDays = value => {
    const next = new URLSearchParams(params);
    next.set('range', String(value));
    setParams(next, { replace: true });
  };
  const label = RANGES.find(r => r.value === days).label.toLowerCase();
  return { days, setDays, label, compared: days === 365 ? 'prior 12 months' : `prior ${days} days` };
}
