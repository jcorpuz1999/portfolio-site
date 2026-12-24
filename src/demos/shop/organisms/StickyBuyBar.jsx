import Photo from '../../Photo';
import Price from '../atoms/Price';
import AddToCartButton from '../molecules/AddToCartButton';

/* On phones, keeps the main action in reach once the real button has scrolled away. */
export default function StickyBuyBar({ product, variant, qty, show, getFlyEl }) {
  return (
    <div className={`s-sticky${show ? ' is-show' : ''}`} aria-hidden={!show ? 'true' : undefined} inert={!show ? true : undefined}>
      <Photo name={variant.img} w={96} alt="" width="48" height="48" />
      <div className="s-sticky__text">
        <strong>{product.name}</strong>
        <Price value={variant.price} size="sm" />
      </div>
      <AddToCartButton product={product} variant={variant} qty={qty} getFlyEl={getFlyEl} short />
    </div>
  );
}
