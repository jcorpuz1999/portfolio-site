import { Link } from 'react-router-dom';
import { to } from '../paths';

export default function Logo({ href = to('') }) {
  return (
    <Link to={href} className="s-logo" aria-label="Alon Goods, home">
      <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="currentColor" />
        <path d="M5 12c3-3 5-3 8 0s5 3 8 0 4-2.5 6-1" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M5 18.5c3-3 5-3 8 0s5 3 8 0 4-2.5 6-1" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity=".72" />
        <path d="M5 25c3-3 5-3 8 0s5 3 8 0 4-2.5 6-1" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity=".45" />
      </svg>
      <span>Alon Goods</span>
    </Link>
  );
}
