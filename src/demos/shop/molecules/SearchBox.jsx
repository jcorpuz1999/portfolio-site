import { useId, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import Photo from '../../Photo';
import { searchProducts, defaultVariant } from '../data';
import { useOutside } from '../hooks';
import { peso } from '../../admin/format';
import { productPath, to } from '../paths';

/* A search field that suggests products as you type. Enter shows every match. */
export default function SearchBox({ autoFocus, onDone }) {
  const nav = useNavigate();
  const id = useId();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const results = useMemo(() => searchProducts(q), [q]);
  const shown = results.slice(0, 5);
  const wrap = useOutside(() => setOpen(false));

  const go = path => { setOpen(false); setQ(''); onDone?.(); nav(path); };
  const submit = e => {
    e.preventDefault();
    if (active >= 0 && shown[active]) return go(productPath(shown[active].slug));
    if (q.trim()) go(`${to('/shop')}?q=${encodeURIComponent(q.trim())}`);
  };
  const onKey = e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive(i => Math.min(shown.length - 1, i + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(i => Math.max(-1, i - 1)); }
    else if (e.key === 'Escape') { setOpen(false); setActive(-1); }
  };
  const listOpen = open && q.trim().length > 0;

  return (
    <div className="s-search" ref={wrap}>
      <form role="search" onSubmit={submit}>
        <Search size={18} aria-hidden="true" />
        <input
          type="search" value={q} autoFocus={autoFocus} placeholder="Search mugs, candles, throws"
          role="combobox" aria-expanded={listOpen} aria-controls={`${id}-list`} aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${id}-o${active}` : undefined} aria-label="Search the shop"
          onChange={e => { setQ(e.target.value); setOpen(true); setActive(-1); }}
          onFocus={() => setOpen(true)} onKeyDown={onKey}
        />
      </form>
      {listOpen && (
        <ul className="s-search__list" id={`${id}-list`} role="listbox" aria-label="Suggestions">
          {shown.map((p, i) => (
            <li key={p.slug} id={`${id}-o${i}`} role="option" aria-selected={i === active}>
              <button type="button" tabIndex={-1} className={i === active ? 'is-active' : ''} onClick={() => go(productPath(p.slug))}>
                <Photo name={defaultVariant(p).img} w={88} alt="" width="44" height="44" />
                <span><strong>{p.name}</strong><span className="s-muted s-xs">{p.category}</span></span>
                <span className="s-price s-price--sm">{peso(p.price)}</span>
              </button>
            </li>
          ))}
          {shown.length === 0 && <li className="s-search__none" role="option" aria-selected="false">Nothing matches “{q.trim()}”. Try “candle” or “linen”.</li>}
          {results.length > 0 && <li role="option" aria-selected="false"><button type="button" tabIndex={-1} className="s-search__all" onClick={() => go(`${to('/shop')}?q=${encodeURIComponent(q.trim())}`)}>See all {results.length} results</button></li>}
        </ul>
      )}
    </div>
  );
}
