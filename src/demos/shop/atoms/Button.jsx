import { Link } from 'react-router-dom';

/* One button for every action. Pass `to` for a router link, `href` for a plain link. */
export default function Button({ variant = 'primary', size, full, to, href, className = '', children, ...rest }) {
  const cls = `s-btn s-btn--${variant}${size ? ` s-btn--${size}` : ''}${full ? ' s-btn--full' : ''}${className ? ` ${className}` : ''}`;
  if (to) return <Link to={to} className={cls} {...rest}>{children}</Link>;
  if (href) return <a href={href} className={cls} {...rest}>{children}</a>;
  return <button type="button" className={cls} {...rest}>{children}</button>;
}

export function IconButton({ label, bordered, className = '', children, ...rest }) {
  return (
    <button type="button" className={`s-iconbtn${bordered ? ' s-iconbtn--bordered' : ''}${className ? ` ${className}` : ''}`} aria-label={label} {...rest}>
      {children}
    </button>
  );
}
