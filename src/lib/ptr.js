import { useSyncExternalStore } from 'react';

/*
 * Pull to refresh is for phone width only. Wider screens get a Refresh button instead, and it
 * calls triggerRefresh() so both ways run the same thing and show the same spinner and tick.
 */
export const PTR_EVENT = 'ptr:trigger';
export const triggerRefresh = () => window.dispatchEvent(new CustomEvent(PTR_EVENT));

/* Whether a refresh is running, so a Refresh button can show it and ignore extra clicks. */
let busy = false;
const listeners = new Set();
export const setRefreshBusy = value => {
  if (busy === value) return;
  busy = value;
  listeners.forEach(fn => fn());
};
const subscribe = fn => { listeners.add(fn); return () => listeners.delete(fn); };
export const useRefreshBusy = () => useSyncExternalStore(subscribe, () => busy, () => false);
