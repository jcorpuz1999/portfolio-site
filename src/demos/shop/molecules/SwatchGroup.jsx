import { useRef } from 'react';

/* Colour options as a radio group. Arrow keys move between them. */
export default function SwatchGroup({ options, value, onChange, label }) {
  const refs = useRef([]);
  const onKey = (e, i) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (i + step + options.length) % options.length;
    refs.current[next]?.focus();
    onChange(options[next]);
  };
  return (
    <div className="s-swatches" role="radiogroup" aria-label={label}>
      {options.map((o, i) => (
        <button
          key={o.sku}
          ref={el => { refs.current[i] = el; }}
          type="button"
          role="radio"
          aria-checked={o.sku === value}
          aria-label={`${o.label}${o.available === false ? ', sold out' : ''}`}
          tabIndex={o.sku === value ? 0 : -1}
          className={`s-swatch${o.available === false ? ' is-out' : ''}`}
          style={{ '--c': o.swatch }}
          onClick={() => onChange(o)}
          onKeyDown={e => onKey(e, i)}
        />
      ))}
    </div>
  );
}
