import { useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { defaultVariant, getProduct, relatedTo } from '../data';
import { to } from '../paths';
import { useTitle, useVisible } from '../hooks';
import Breadcrumbs from '../molecules/Breadcrumbs';
import ProductGallery from '../organisms/ProductGallery';
import BuyBox from '../organisms/BuyBox';
import StickyBuyBar from '../organisms/StickyBuyBar';
import ReviewList from '../organisms/ReviewList';
import ProductGrid from '../organisms/ProductGrid';
import NotFound from './NotFound';

function View({ product }) {
  const [sku, setSku] = useState(null);
  const [qty, setQty] = useState(1);
  const [now] = useState(() => new Date());
  const flyRef = useRef(null);
  const [buyRef, buyVisible] = useVisible();
  const variant = product.variants.find(v => v.sku === sku) || defaultVariant(product);
  useTitle(product.name);

  const seeReviews = () => document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="s-wrap s-product">
      <Breadcrumbs trail={[{ label: 'Home', to: to('') }, { label: 'Shop', to: to('/shop') }, { label: product.category, to: `${to('/shop')}?category=${product.category}` }, { label: product.name }]} />
      <div className="s-product__grid">
        <ProductGallery img={variant.img} name={`${product.name}, ${variant.label}`} stageRef={flyRef} />
        <BuyBox product={product} variant={variant} onVariant={o => setSku(o.sku)} qty={qty} onQty={setQty} flyRef={flyRef} buyRef={buyRef} onSeeReviews={seeReviews} now={now} />
      </div>
      <ReviewList product={product} id="reviews" />
      <section className="s-section--tight" aria-labelledby="rel-h">
        <h2 className="s-h2 s-sectionhead" id="rel-h">You might also like</h2>
        <ProductGrid products={relatedTo(product)} />
      </section>
      {variant.available && <StickyBuyBar product={product} variant={variant} qty={qty} show={!buyVisible} getFlyEl={() => flyRef.current} />}
    </div>
  );
}

export default function Product() {
  const { slug } = useParams();
  const product = getProduct(slug);
  if (!product) return <NotFound what="product" />;
  return <View key={slug} product={product} />;
}
