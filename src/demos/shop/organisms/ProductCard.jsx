import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { defaultVariant } from '../data';
import { productPath } from '../paths';
import ProductImage from '../atoms/ProductImage';
import Price from '../atoms/Price';
import Badge from '../atoms/Badge';
import Rating from '../atoms/Rating';
import Button from '../atoms/Button';
import WishlistButton from '../molecules/WishlistButton';
import AddToCartButton from '../molecules/AddToCartButton';

function statusBadge(p) {
  if (p.variants.every(v => !v.available)) return <Badge tone="out">Sold out</Badge>;
  const v = defaultVariant(p);
  if (p.badge === 'New') return <Badge tone="new">New</Badge>;
  if (v.low && p.variants.filter(x => x.available).length === 1) return <Badge tone="low">Only {v.stock} left</Badge>;
  if (p.badge) return <Badge tone="best">{p.badge}</Badge>;
  return null;
}

export default function ProductCard({ product, eager }) {
  const v = defaultVariant(product);
  const imgRef = useRef(null);
  const soldOut = product.variants.every(x => !x.available);
  return (
    <article className="s-card">
      <div className="s-card__media">
        <Link to={productPath(product.slug)} aria-label={`${product.name}, view details`} tabIndex={-1}>
          <ProductImage img={v.img} alt="" eager={eager} imgRef={imgRef} className="s-card__tile" />
        </Link>
        <div className="s-card__badge">{statusBadge(product)}</div>
        <WishlistButton product={product} className="s-card__wish" />
        <div className="s-card__quick">
          {soldOut ? <Button to={productPath(product.slug)} variant="secondary" size="sm" full>See details</Button>
            : product.options ? <Button to={productPath(product.slug)} variant="secondary" size="sm" full>Choose options</Button>
              : <AddToCartButton product={product} variant={v} size="sm" full short getFlyEl={() => imgRef.current} />}
        </div>
      </div>
      <div className="s-card__body">
        <p className="s-xs s-muted">{product.category}</p>
        <h3 className="s-card__name"><Link to={productPath(product.slug)}>{product.name}</Link></h3>
        <Rating value={product.rating} count={product.reviews} size={14} />
        <div className="s-card__foot">
          <span className="s-card__price">{product.options > 1 && <span className="s-xs s-muted">From </span>}<Price value={product.price} /></span>
          {product.options > 1 && (
            <span className="s-card__dots" aria-label={`${product.options} colours`}>
              {product.variants.map(x => <i key={x.sku} style={{ '--c': x.swatch }} />)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
