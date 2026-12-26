import { useEffect } from 'react';

/* Keeps the browser tab title in step with the page being shown. */
export function usePageTitle(title) {
  useEffect(() => {
    const previous = document.title;
    document.title = title;
    return () => { document.title = previous; };
  }, [title]);
}
