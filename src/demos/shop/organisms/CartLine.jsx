import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { useShop } from '../hooks';
import { productPath } from '../paths';
import ProductImage from '../atoms/ProductImage';
import Price from '../atoms/Price';
import QuantityStepper from '../molecules/QuantityStepper';

/* One line in the cart, used in the drawer and on the cart page. */
export default function CartLine({ item, onNavigate, compact }) {
  const shop = useShop();
  const cap = Math.min(10, item.variant.stock);
  const optionLabel = item.product.options ? item.variant.label : '';
  return (
    <li className={`s-line${compact ? ' s-line--compact' : ''}`}>
      <Link to={productPath(item.product.slug)} onClick={onNavigate} className="s-line__img" aria-label={`View ${item.name}`}>
        <ProductImage img={item.img} alt="" size={200} />
      </Link>
      <div className="s-line__main">
        <Link to={productPath(item.product.slug)} onClick={onNavigate} className="s-line__name">{item.name}</Link>
        <p className="s-small s-muted">{optionLabel || item.product.spec}</p>
        {item.qty >= cap && <p className="s-xs s-warn">{item.variant.stock <= 10 ? `Only ${item.variant.stock} in stock` : 'Maximum per order'}</p>}
        <div className="s-line__row">
          <QuantityStepper compact value={item.qty} max={cap} label={item.name} onChange={q => shop.setQty(item.sku, q)} />
          <button type="button" className="s-line__remove" onClick={() => shop.remove(item.sku)} aria-label={`Remove ${item.name} from cart`}>
            <Trash2 size={16} aria-hidden="true" /> Remove
          </button>
        </div>
      </div>
      <Price value={item.price * item.qty} className="s-line__total" />
    </li>
  );
}
