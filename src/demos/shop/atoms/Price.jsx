import { peso } from '../../admin/format';

export default function Price({ value, size, digits = 0, className = '' }) {
  return <span className={`s-price${size ? ` s-price--${size}` : ''}${className ? ` ${className}` : ''}`}>{peso(value, digits)}</span>;
}
