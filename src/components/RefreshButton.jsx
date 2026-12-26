import { triggerRefresh, useRefreshBusy } from '../lib/ptr';
import { useMobileView } from '../lib/useMobileView';
import './RefreshButton.css';

/* Wider than a phone: a button does what pulling down does on a phone. */
export default function RefreshButton() {
  const mobile = useMobileView();
  const busy = useRefreshBusy();
  if (mobile) return null;
  return (
    <button
      type="button"
      className="refresh-button"
      aria-label="Refresh this page"
      title="Refresh this page"
      aria-disabled={busy || undefined}
      onClick={() => { if (!busy) triggerRefresh(); }}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 12a8 8 0 1 1-2.6-5.9" />
        <path d="M20 4v5h-5" />
      </svg>
    </button>
  );
}
