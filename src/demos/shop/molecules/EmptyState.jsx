export default function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="s-empty">
      {Icon && <span className="s-empty__icon"><Icon size={28} aria-hidden="true" /></span>}
      <h2 className="s-h3">{title}</h2>
      {children && <p className="s-muted">{children}</p>}
      {action}
    </div>
  );
}
