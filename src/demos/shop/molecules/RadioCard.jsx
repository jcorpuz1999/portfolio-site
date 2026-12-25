/* A choice shown as a card, with the price or note on the right. */
export default function RadioCard({ name, value, checked, onChange, title, detail, aside, disabled, reason, children }) {
  return (
    <label className={`s-rcard${checked ? ' is-checked' : ''}${disabled ? ' is-disabled' : ''}`}>
      <input type="radio" name={name} value={value} checked={checked} onChange={() => onChange(value)} disabled={disabled} />
      <span className="s-rcard__dot" aria-hidden="true" />
      <span className="s-rcard__main">
        <span className="s-rcard__title">{title}</span>
        {detail && <span className="s-rcard__detail">{disabled && reason ? reason : detail}</span>}
        {children}
      </span>
      {aside && <span className="s-rcard__aside">{aside}</span>}
    </label>
  );
}
