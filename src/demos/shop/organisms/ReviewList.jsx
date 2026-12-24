import { reviewsFor } from '../data';
import { RatingBars, Review } from '../molecules/Reviews';

export default function ReviewList({ product, id }) {
  return (
    <section className="s-reviews" id={id} aria-labelledby={`${id}-h`}>
      <h2 className="s-h2" id={`${id}-h`}>What people say</h2>
      <div className="s-reviews__grid">
        <RatingBars rating={product.rating} count={product.reviews} />
        <div>
          {reviewsFor(product).map(r => <Review key={r.id} r={r} />)}
          <p className="s-xs s-muted s-reviews__note">Sample reviews written for this demo.</p>
        </div>
      </div>
    </section>
  );
}
