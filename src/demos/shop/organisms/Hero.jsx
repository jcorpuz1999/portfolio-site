import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Photo from '../../Photo';
import { defaultVariant, getProduct } from '../data';
import { useMedia } from '../hooks';
import { DUR, EASE } from '../motion';
import { productPath, to } from '../paths';
import { peso } from '../../admin/format';
import Button from '../atoms/Button';
import RoomScene from '../molecules/RoomScene';

/* Three things from the room, as small cards on the photo. They rise in once, in order, then stay still. */
const PICKS = [
  { slug: 'linen-throw-blanket', cls: 'a', short: 'Linen throw' },
  { slug: 'stoneware-mug-set', cls: 'b', short: 'Mug set' },
  { slug: 'soy-candle-pandan-rain', cls: 'c', short: 'Pandan candle' },
];

export default function Hero() {
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const cards = PICKS.map(p => ({ ...p, product: getProduct(p.slug) })).filter(p => p.product);
  return (
    <section className="s-hero" aria-labelledby="hero-h">
      <div className="s-wrap s-hero__in">
        <div className="s-hero__copy">
          <h1 id="hero-h" className="s-display">Everyday objects, made slowly.</h1>
          <p className="s-lead">Stoneware, linen and soy candles in small batches. Ships from Quezon City in 3 to 5 days, free over ₱2,000.</p>
          <div className="s-hero__cta">
            <Button to={to('/shop')} size="lg">Shop the collection</Button>
            <Button to={`${to('/shop')}?sort=rating`} variant="secondary" size="lg">See best rated</Button>
          </div>
        </div>
        <div className="s-hero__art">
          <Photo name="room-candles" w={1100} h={1030} eager alt="A living room with lit candles, a sofa and a wooden wall" fallback={<RoomScene img="candle-cedar" label="A drawn living room with a candle on the shelf" />} />
          <Link to={productPath('soy-candle-calamansi-mint')} className="s-hero__note">
            <span className="s-badge s-badge--new">New</span>
            <span><strong>Calamansi &amp; Mint</strong><span className="s-small s-muted">Bright citrus candle</span></span>
          </Link>
          <ul className="s-hero__cards" aria-label="Pieces from this room">
            {cards.map(({ slug, cls, short, product }, i) => (
              <motion.li
                key={slug}
                className={`s-hero__card s-hero__card--${cls}`}
                initial={reduced ? false : { opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0, transition: { duration: DUR.slow, ease: EASE.out, delay: 0.15 + i * 0.08 } }}
              >
                <Link to={productPath(slug)}>
                  <Photo name={defaultVariant(product).img} w={260} alt="" eager />
                  <span className="s-hero__cardtext"><strong>{short}</strong><span>{peso(product.price)}</span></span>
                </Link>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
