import { Link } from 'react-router-dom';

function Chevron() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

/* Back link, title and intro shared by the projects pages. */
export default function SubHeader({ backTo, backLabel, title, children }) {
  return (
    <header className="sub__head">
      <Link to={backTo} className="sub__back"><Chevron />{backLabel}</Link>
      <h1 className="sub__title">{title}</h1>
      {children && <p className="sub__lead">{children}</p>}
    </header>
  );
}
