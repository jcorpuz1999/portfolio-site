import './SuccessIcon.css';

/*
 * Success icon: the circle draws first, then the tick draws inside it, 470ms in all.
 * It takes its colour from the text around it. Mount it when the success happens and it plays once.
 */
export default function SuccessIcon({ size = 24, className = '', label }) {
  return (
    <svg
      className={`success ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : 'true'}
      focusable="false"
    >
      <circle className="success__ring" cx="32" cy="32" r="29" pathLength="1" />
      <path className="success__mark" d="M19 33.5 28 42l17-19" pathLength="1" />
    </svg>
  );
}
