import { LOGOS } from '../data/logos';

const stroke = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

const NAV_ICONS = {
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5c.6-4 3.700-6 7.500-6s6.900 2 7.500 6" />
    </>
  ),
  code: (
    <>
      <path d="m7.5 7-5 5 5 5" />
      <path d="m16.500 7 5 5-5 5" />
      <path d="m14 5-4 14" />
    </>
  ),
  timeline: (
    <>
      <circle cx="4.500" cy="12" r="2.500" />
      <circle cx="12.500" cy="12" r="2.500" />
      <path d="M7 12h3M15 12h7" />
      <path d="m19 9 3 3-3 3" />
    </>
  ),
  award: (
    <>
      <circle cx="12" cy="9" r="6" />
      <path d="m8.500 14-2 7.500 5.500-2.500 5.500 2.500-2-7.500" />
    </>
  ),
  trend: (
    <>
      <path d="M3 17.5 9 11.5l4 4 8-8" />
      <path d="M15.5 7.5H21V13" />
    </>
  ),
  steps: (
    <>
      <circle cx="5" cy="6" r="2.2" />
      <circle cx="12" cy="12" r="2.2" />
      <circle cx="19" cy="18" r="2.2" />
      <path d="M6.7 7.6 10.3 10.4M13.7 13.6l3.6 2.8" />
    </>
  ),
  mail: (
    <>
      <rect x="2.500" y="5" width="19" height="14" rx="2" />
      <path d="m3.500 7 8.500 6.500L20.500 7" />
    </>
  ),
};

export function NavIcon({ name }) {
  return <svg {...stroke}>{NAV_ICONS[name]}</svg>;
}

export function Logo({ name, size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={LOGOS[name]} />
    </svg>
  );
}
