import { Link } from 'react-router-dom';
import Photo from '../../Photo';
import { CATEGORIES, categoryCount } from '../data';
import { to } from '../paths';

const PICK = { Tableware: 'mug-sage', Textiles: 'throw-oat', Candles: 'candle-cedar', Home: 'planter-slate' };

export default function CategoryTiles() {
  return (
    <ul className="s-cats">
      {CATEGORIES.map(c => (
        <li key={c}>
          <Link to={`${to('/shop')}?category=${c}`} className="s-cat">
            <Photo name={PICK[c]} w={480} alt="" />
            <span className="s-cat__label"><strong>{c}</strong><span className="s-small s-muted">{categoryCount(c)} {categoryCount(c) === 1 ? 'product' : 'products'}</span></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
