import { Link } from 'react-router-dom';
import Photo from '../../Photo';
import { PRODUCTS, sortProducts } from '../data';
import { to } from '../paths';
import { useTitle } from '../hooks';
import Hero from '../organisms/Hero';
import CategoryTiles from '../organisms/CategoryTiles';
import ProductGrid from '../organisms/ProductGrid';
import ValueProps from '../organisms/ValueProps';
import Newsletter from '../organisms/Newsletter';
import RoomScene from '../molecules/RoomScene';

const best = sortProducts(PRODUCTS, 'featured').slice(0, 4);

export default function Home() {
  useTitle('');
  return (
    <>
      <Hero />
      <section className="s-section s-wrap" aria-labelledby="cats-h">
        <div className="s-sectionhead"><h2 className="s-h2" id="cats-h">Shop by category</h2></div>
        <CategoryTiles />
      </section>
      <section className="s-section s-wrap" aria-labelledby="best-h">
        <div className="s-sectionhead">
          <h2 className="s-h2" id="best-h">Best sellers</h2>
          <Link to={to('/shop')} className="s-link">See all products</Link>
        </div>
        <ProductGrid products={best} />
      </section>
      <section className="s-story" aria-labelledby="story-h">
        <div className="s-wrap s-story__in">
          <div className="s-story__art" aria-hidden="true">
            <Photo name="room-living" w={900} h={810} alt="" fallback={<RoomScene img="candle-cedar" />} />
          </div>
          <div className="s-story__copy">
            <h2 className="s-h2" id="story-h">Plain materials, small batches</h2>
            <p className="s-lead">Clay, linen, soy wax and seagrass. We keep the list short so every piece can be made properly and repaired, washed or refilled for years.</p>
            <ul className="s-story__facts">
              <li><strong>40</strong><span>candles poured per batch</span></li>
              <li><strong>14</strong><span>days to change your mind</span></li>
              <li><strong>0</strong><span>plastic fill in the box</span></li>
            </ul>
            <Link to={`${to('/shop')}?category=Candles`} className="s-btn s-btn--secondary s-btn--lg">Shop candles</Link>
          </div>
        </div>
      </section>
      <section className="s-section s-wrap" aria-label="Why shop here"><ValueProps /></section>
      <Newsletter />
    </>
  );
}
