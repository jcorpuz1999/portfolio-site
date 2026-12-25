import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SearchX, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES, PRICE_BANDS, PRODUCTS, SORTS, searchProducts, sortProducts } from '../data';
import { to } from '../paths';
import { useTitle } from '../hooks';
import Button from '../atoms/Button';
import { Select } from '../atoms/Fields';
import Breadcrumbs from '../molecules/Breadcrumbs';
import EmptyState from '../molecules/EmptyState';
import FilterPanel from '../organisms/FilterPanel';
import FilterSheet from '../organisms/FilterSheet';
import ProductGrid from '../organisms/ProductGrid';

/* Filters live in the address (?category=Candles&price=u1000), so a filtered view can be shared or bookmarked. */
export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const [sheet, setSheet] = useState(false);

  const q = params.get('q') || '';
  const category = CATEGORIES.includes(params.get('category')) ? params.get('category') : '';
  const price = PRICE_BANDS.some(b => b[0] === params.get('price')) ? params.get('price') : '';
  const stock = params.get('stock') === '1';
  const sort = SORTS.some(s => s[0] === params.get('sort')) ? params.get('sort') : 'featured';

  const update = patch => {
    const next = new URLSearchParams(params);
    for (const [k, val] of Object.entries(patch)) {
      if (val === '' || val === false || val == null || (k === 'sort' && val === 'featured')) next.delete(k);
      else next.set(k, val === true ? '1' : val);
    }
    setParams(next, { replace: true });
  };
  const clear = () => setParams(new URLSearchParams(), { replace: true });

  const list = useMemo(() => {
    let l = q ? searchProducts(q) : PRODUCTS;
    if (category) l = l.filter(p => p.category === category);
    const band = PRICE_BANDS.find(b => b[0] === price);
    if (band) l = l.filter(p => p.price >= band[2] && p.price <= band[3]);
    if (stock) l = l.filter(p => p.variants.some(v => v.available));
    return sortProducts(l, sort);
  }, [q, category, price, stock, sort]);

  const chips = [
    q && { key: 'q', label: `“${q}”`, clear: { q: '' } },
    category && { key: 'category', label: category, clear: { category: '' } },
    price && { key: 'price', label: PRICE_BANDS.find(b => b[0] === price)[1], clear: { price: '' } },
    stock && { key: 'stock', label: 'In stock', clear: { stock: false } },
  ].filter(Boolean);

  const heading = q ? `Results for “${q}”` : category || 'All products';
  useTitle(heading);

  return (
    <div className="s-wrap s-catalog">
      <Breadcrumbs trail={[{ label: 'Home', to: to('') }, { label: 'Shop', to: category || q ? to('/shop') : undefined }, ...(category ? [{ label: category }] : [])]} />
      <header className="s-catalog__head">
        <h1 className="s-h1">{heading}</h1>
        <p className="s-muted" role="status" aria-live="polite">{list.length} {list.length === 1 ? 'product' : 'products'}</p>
      </header>

      <div className="s-catalog__bar">
        <Button variant="secondary" size="sm" className="s-catalog__filterbtn" onClick={() => setSheet(true)}>
          <SlidersHorizontal size={16} aria-hidden="true" /> Filters{chips.length ? ` (${chips.length})` : ''}
        </Button>
        <ul className="s-chips" aria-label="Active filters">
          {chips.map(c => (
            <li key={c.key}><button type="button" onClick={() => update(c.clear)} aria-label={`Remove filter ${c.label}`}>{c.label}<X size={14} aria-hidden="true" /></button></li>
          ))}
          {chips.length > 1 && <li><button type="button" className="s-chips__clear" onClick={clear}>Clear all</button></li>}
        </ul>
        <label className="s-sort">
          <span className="s-small s-muted">Sort by</span>
          <Select value={sort} onChange={e => update({ sort: e.target.value })} aria-label="Sort products">
            {SORTS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </Select>
        </label>
      </div>

      <div className="s-catalog__layout">
        <aside className="s-catalog__side" aria-label="Filters"><FilterPanel value={{ category, price, stock }} onChange={update} /></aside>
        <div>
          {list.length > 0
            ? <ProductGrid products={list} columns={3} />
            : (
              <EmptyState icon={SearchX} title="Nothing matches those filters" action={<Button onClick={clear}>Clear filters</Button>}>
                {q ? <>No products match “{q}”. Try “candle”, “linen” or “planter”.</> : 'Try a wider price range or turn off the in-stock filter.'}
              </EmptyState>
            )}
        </div>
      </div>

      <FilterSheet open={sheet} onClose={() => setSheet(false)} value={{ category, price, stock }} onChange={update} resultCount={list.length} onClear={clear} />
    </div>
  );
}
