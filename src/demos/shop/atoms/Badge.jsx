export default function Badge({ tone = 'neutral', children }) {
  return <span className={`s-badge s-badge--${tone}`}>{children}</span>;
}
