import { ratingSplit } from '../data';
import Rating from '../atoms/Rating';

export function RatingBars({ rating, count }) {
  const split = ratingSplit(rating);
  return (
    <div className="s-ratingbars">
      <div className="s-ratingbars__head">
        <span className="s-ratingbars__num">{rating.toFixed(1)}</span>
        <Rating value={rating} size={18} />
        <span className="s-muted s-small">Based on {count} reviews</span>
      </div>
      <ul>
        {split.map((pct, i) => (
          <li key={i}>
            <span>{5 - i} star</span>
            <span className="s-ratingbars__track"><span style={{ width: `${pct}%` }} /></span>
            <span className="s-muted">{pct}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Review({ r }) {
  return (
    <article className="s-review">
      <Rating value={r.rating} size={15} />
      <h3 className="s-h3">{r.title}</h3>
      <p>{r.body}</p>
      <p className="s-small s-muted">{r.name}, {r.city} · {r.daysAgo} days ago · Verified buyer</p>
    </article>
  );
}
