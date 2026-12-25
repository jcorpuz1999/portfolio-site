import { CATEGORIES, PRICE_BANDS, PRODUCTS, categoryCount } from '../data';
import { Checkbox } from '../atoms/Fields';

function Group({ legend, children }) {
  return <fieldset className="s-filter"><legend>{legend}</legend>{children}</fieldset>;
}

function Choice({ name, value, checked, onChange, children, count }) {
  return (
    <label className={`s-choice${checked ? ' is-on' : ''}`}>
      <input type="radio" name={name} value={value} checked={checked} onChange={() => onChange(value)} />
      <span>{children}</span>
      {count != null && <span className="s-choice__n">{count}</span>}
    </label>
  );
}

/* The filters themselves. Used in the sidebar on wide screens and in a sheet on narrow ones. */
export default function FilterPanel({ value, onChange, idPrefix = 'f' }) {
  return (
    <div className="s-filters">
      <Group legend="Category">
        <Choice name={`${idPrefix}-cat`} value="" checked={!value.category} onChange={v => onChange({ category: v })} count={PRODUCTS.length}>All</Choice>
        {CATEGORIES.map(c => (
          <Choice key={c} name={`${idPrefix}-cat`} value={c} checked={value.category === c} onChange={v => onChange({ category: v })} count={categoryCount(c)}>{c}</Choice>
        ))}
      </Group>
      <Group legend="Price">
        <Choice name={`${idPrefix}-price`} value="" checked={!value.price} onChange={v => onChange({ price: v })}>Any price</Choice>
        {PRICE_BANDS.map(([id, label]) => (
          <Choice key={id} name={`${idPrefix}-price`} value={id} checked={value.price === id} onChange={v => onChange({ price: v })}>{label}</Choice>
        ))}
      </Group>
      <Group legend="Availability">
        <Checkbox checked={value.stock} onChange={e => onChange({ stock: e.target.checked })}>In stock only</Checkbox>
      </Group>
    </div>
  );
}
