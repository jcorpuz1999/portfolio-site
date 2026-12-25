import { useAnimatedNumber } from '../hooks';
import { peso } from '../../admin/format';

/* A price that counts to its new value, so a changed total is noticed. */
export default function AnimatedPrice({ value, digits = 0, className = '' }) {
  const shown = useAnimatedNumber(value);
  return <span className={`s-price ${className}`} aria-label={peso(value, digits)}>{peso(shown, digits)}</span>;
}
