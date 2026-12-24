import { Heart } from 'lucide-react';
import { useShop } from '../hooks';

export default function WishlistButton({ product, variant = 'icon', className = '' }) {
  const shop = useShop();
  const on = shop.isWished(product.slug);
  const label = on ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`;
  if (variant === 'text') {
    return (
      <button type="button" className={`s-btn s-btn--secondary s-btn--lg s-wish-text${on ? ' is-on' : ''}${className ? ` ${className}` : ''}`} aria-pressed={on} onClick={() => shop.toggleWish(product)}>
        <Heart size={18} className="s-heart" aria-hidden="true" fill={on ? 'currentColor' : 'none'} />
        {on ? 'Saved' : 'Save'}
      </button>
    );
  }
  return (
    <button type="button" className={`s-wish${on ? ' is-on' : ''}${className ? ` ${className}` : ''}`} aria-label={label} aria-pressed={on} onClick={e => { e.preventDefault(); shop.toggleWish(product); }}>
      <Heart size={18} className="s-heart" aria-hidden="true" fill={on ? 'currentColor' : 'none'} />
    </button>
  );
}
