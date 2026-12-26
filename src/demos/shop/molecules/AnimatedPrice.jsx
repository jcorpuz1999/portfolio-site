import RollingText from '../../../components/RollingText';
import { peso } from '../../admin/format';

/* A price whose digits roll to the new value, so a changed total is noticed. */
export default function AnimatedPrice({ value, digits = 0, className = '' }) {
  return <span className={`s-price ${className}`}><RollingText value={peso(value, digits)} /></span>;
}
