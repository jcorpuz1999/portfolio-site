import { useSyncExternalStore } from 'react';

/* "Mobile view" is phone width. It is the same width where the portfolio's navigation moves to the bottom. */
export const MOBILE_QUERY = '(max-width: 767px)';

const subscribe = onChange => {
  const media = window.matchMedia(MOBILE_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};

export function useMobileView() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(MOBILE_QUERY).matches, () => false);
}
