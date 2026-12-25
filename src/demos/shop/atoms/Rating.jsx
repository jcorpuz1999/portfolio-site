import { Star } from 'lucide-react';

const stars = (size, fill) => [0, 1, 2, 3, 4].map(i => <Star key={i} size={size} fill={fill ? 'currentColor' : 'none'} strokeWidth={fill ? 0 : 1.5} aria-hidden="true" />);

export default function Rating({ value, count, size = 16, onCount }) {
  const label = `Rated ${value.toFixed(1)} out of 5${count != null ? ` from ${count} reviews` : ''}`;
  return (
    <span className="s-rating">
      <span className="s-stars" role="img" aria-label={label}>
        <span className="s-stars__base">{stars(size, true)}</span>
        <span className="s-stars__fill" style={{ width: `${(value / 5) * 100}%` }}>{stars(size, true)}</span>
      </span>
      {count != null && (onCount
        ? <button type="button" className="s-link s-small" onClick={onCount}>{value.toFixed(1)} ({count})</button>
        : <span className="s-muted">{value.toFixed(1)} ({count})</span>)}
    </span>
  );
}
