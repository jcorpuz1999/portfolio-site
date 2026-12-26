import SuccessIcon from '../../components/SuccessIcon';
import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2, ChevronLeft, ChevronRight, CircleDot, Info, Package, Truck, TriangleAlert, Undo2, X, XCircle,
} from 'lucide-react';
import { useDialog, useOutside } from './hooks';
import { useStore } from './useStore';
import { initials } from './format';
import { STATUS_LABEL } from './data';

/* ---------- Buttons ---------- */

export function Button({ variant = 'default', size = 'md', icon: Icon, to, children, className = '', ...rest }) {
  const cls = `a-btn a-btn--${variant} a-btn--${size} ${className}`;
  const inner = <>{Icon && <Icon size={size === 'sm' ? 15 : 17} aria-hidden="true" />}{children}</>;
  if (to) return <Link to={to} className={cls} {...rest}>{inner}</Link>;
  return <button type="button" className={cls} {...rest}>{inner}</button>;
}

export function IconButton({ label, icon: Icon, className = '', badge, ...rest }) {
  return (
    <button type="button" className={`a-iconbtn ${className}`} aria-label={label} title={label} {...rest}>
      <Icon size={19} aria-hidden="true" />
      {badge ? <span className="a-iconbtn__badge" aria-hidden="true">{badge}</span> : null}
    </button>
  );
}

/* ---------- Status ---------- */

const STATUS_ICON = { new: CircleDot, packing: Package, shipped: Truck, delivered: CheckCircle2, cancelled: XCircle, refunded: Undo2 };

export function StatusPill({ status }) {
  const Icon = STATUS_ICON[status];
  return (
    <span className={`a-pill a-pill--${status}`}>
      <Icon size={14} aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function Badge({ tone = 'neutral', children }) {
  return <span className={`a-badge a-badge--${tone}`}>{children}</span>;
}

export function Avatar({ name, size = 36 }) {
  return (
    <span className="a-avatar" style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

/* ---------- Layout bits ---------- */

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="a-pagehead">
      <div>
        <h1 className="a-h1">{title}</h1>
        {subtitle && <p className="a-sub">{subtitle}</p>}
      </div>
      {actions && <div className="a-pagehead__actions">{actions}</div>}
    </div>
  );
}

export function Card({ title, subtitle, actions, children, className = '', flush }) {
  return (
    <section className={`a-card ${className}`}>
      {(title || actions) && (
        <header className="a-card__head">
          <div>
            {title && <h2 className="a-h2">{title}</h2>}
            {subtitle && <p className="a-sub">{subtitle}</p>}
          </div>
          {actions && <div className="a-card__actions">{actions}</div>}
        </header>
      )}
      <div className={flush ? 'a-card__body a-card__body--flush' : 'a-card__body'}>{children}</div>
    </section>
  );
}

export function EmptyState({ icon: Icon = Info, title, body, action }) {
  return (
    <div className="a-empty">
      <Icon size={28} aria-hidden="true" />
      <h3>{title}</h3>
      {body && <p>{body}</p>}
      {action}
    </div>
  );
}

/* ---------- Inputs ---------- */

export function Field({ label, hint, error, children }) {
  const id = useId();
  return (
    <div className="a-field">
      <label htmlFor={id} className="a-label">{label}</label>
      {children(id, { 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? `${id}-err` : undefined })}
      {hint && !error && <p className="a-hint">{hint}</p>}
      {error && <p className="a-error" id={`${id}-err`}>{error}</p>}
    </div>
  );
}

export function Switch({ checked, onChange, label, description }) {
  const id = useId();
  return (
    <div className="a-switchrow">
      <div>
        <label htmlFor={id} className="a-label">{label}</label>
        {description && <p className="a-hint">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        className="a-switch"
        onClick={() => onChange(!checked)}
      >
        <span />
      </button>
    </div>
  );
}

export function Segmented({ label, value, onChange, options }) {
  return (
    <div className="a-seg" role="group" aria-label={label}>
      {options.map(o => (
        <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Tabs({ label, tabs, value, onChange }) {
  return (
    <div className="a-tabs" role="tablist" aria-label={label}>
      {tabs.map(t => (
        <button
          key={t.value}
          type="button"
          role="tab"
          aria-selected={value === t.value}
          className="a-tab"
          onClick={() => onChange(t.value)}
        >
          {t.label}
          {t.count != null && <span className="a-tab__count">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function Pagination({ page, pages, total, perPage, onPage }) {
  if (total === 0) return null;
  const from = (page - 1) * perPage + 1;
  const to = Math.min(total, page * perPage);
  return (
    <div className="a-pager">
      <span>Showing {from}–{to} of {total}</span>
      <div>
        <Button size="sm" icon={ChevronLeft} disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page">Previous</Button>
        <span className="a-pager__page">Page {page} of {pages}</span>
        <Button size="sm" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Next page">
          Next<ChevronRight size={15} aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

/* ---------- Overlays ---------- */

export function Modal({ title, onClose, children, footer, size = 'md' }) {
  const ref = useDialog(onClose);
  const id = useId();
  return (
    <div className="a-overlay" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} className={`a-modal a-modal--${size}`} role="dialog" aria-modal="true" aria-labelledby={id} tabIndex={-1}>
        <header className="a-modal__head">
          <h2 id={id} className="a-h2">{title}</h2>
          <IconButton label="Close" icon={X} onClick={onClose} />
        </header>
        <div className="a-modal__body">{children}</div>
        {footer && <footer className="a-modal__foot">{footer}</footer>}
      </div>
    </div>
  );
}

export function Drawer({ title, subtitle, onClose, children, footer }) {
  const ref = useDialog(onClose);
  const id = useId();
  return (
    <div className="a-overlay a-overlay--drawer" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} className="a-drawer" role="dialog" aria-modal="true" aria-labelledby={id} tabIndex={-1}>
        <header className="a-modal__head">
          <div>
            <h2 id={id} className="a-h2">{title}</h2>
            {subtitle && <p className="a-sub">{subtitle}</p>}
          </div>
          <IconButton label="Close" icon={X} onClick={onClose} />
        </header>
        <div className="a-modal__body">{children}</div>
        {footer && <footer className="a-modal__foot">{footer}</footer>}
      </div>
    </div>
  );
}

export function ConfirmDialog({ title, body, confirmLabel, danger, onConfirm, onClose }) {
  return (
    <Modal
      title={title}
      onClose={onClose}
      size="sm"
      footer={
        <>
          <Button onClick={onClose}>Keep as is</Button>
          <Button variant={danger ? 'danger' : 'primary'} data-autofocus onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</Button>
        </>
      }
    >
      <p className="a-body">{body}</p>
    </Modal>
  );
}

/* A button that opens a panel. `children` is a function that receives `close`. */
export function Popover({ trigger, children, align = 'end', className = '' }) {
  const [open, setOpen] = useState(false);
  const ref = useOutside(() => setOpen(false));
  return (
    <div className={`a-pop ${className}`} ref={ref}>
      {trigger({ open, toggle: () => setOpen(o => !o) })}
      {open && (
        <div className={`a-pop__panel a-pop__panel--${align}`}>
          {children({ close: () => setOpen(false) })}
        </div>
      )}
    </div>
  );
}

/* Row of actions behind a "more" button. */
export function ActionMenu({ label = 'More actions', icon: Icon, items }) {
  return (
    <Popover
      trigger={({ open, toggle }) => (
        <IconButton label={label} icon={Icon} aria-haspopup="menu" aria-expanded={open} onClick={toggle} />
      )}
    >
      {({ close }) => (
        <ul className="a-menu" role="menu">
          {items.filter(Boolean).map(item => (
            <li key={item.label} role="none">
              {item.to ? (
                <Link role="menuitem" to={item.to} className="a-menu__item" onClick={close}>
                  {item.icon && <item.icon size={16} aria-hidden="true" />}{item.label}
                </Link>
              ) : (
                <button
                  type="button"
                  role="menuitem"
                  className={`a-menu__item${item.danger ? ' a-menu__item--danger' : ''}`}
                  onClick={() => { close(); item.onClick(); }}
                >
                  {item.icon && <item.icon size={16} aria-hidden="true" />}{item.label}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Popover>
  );
}

/* ---------- Toasts ---------- */

function Toast({ toast, onDone }) {
  const doneRef = useRef(onDone);
  useEffect(() => { doneRef.current = onDone; });
  useEffect(() => {
    const t = setTimeout(() => doneRef.current(), toast.duration || 4200);
    return () => clearTimeout(t);
  }, [toast.id, toast.duration]);
  return (
    <div className={`a-toast a-toast--${toast.tone}`} role="status">
      {toast.tone === 'bad' ? <TriangleAlert size={18} aria-hidden="true" /> : <SuccessIcon size={20} />}
      <span>{toast.text}</span>
      {toast.to && <Link to={toast.to} className="a-toast__link" onClick={onDone}>{toast.linkLabel || 'View'}</Link>}
      <button type="button" aria-label="Dismiss" onClick={onDone}><X size={15} aria-hidden="true" /></button>
    </div>
  );
}

export function ToastHost() {
  const { state, dispatch } = useStore();
  return (
    <div className="a-toasts" aria-live="polite">
      {state.toasts.map(t => (
        <Toast key={t.id} toast={t} onDone={() => dispatch({ type: 'toast/dismiss', id: t.id })} />
      ))}
    </div>
  );
}

/* Small sortable header cell for tables. */
export function SortHead({ label, field, sort, onSort, align }) {
  const active = sort.field === field;
  return (
    <th scope="col" className={align === 'right' ? 'a-th--right' : ''} aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <button type="button" className="a-sorthead" onClick={() => onSort(field)}>
        {label}
        <span className="a-sorthead__mark" aria-hidden="true">{active ? (sort.dir === 'asc' ? '↑' : '↓') : ''}</span>
      </button>
    </th>
  );
}
