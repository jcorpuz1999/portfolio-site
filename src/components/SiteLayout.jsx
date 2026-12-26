import { Outlet } from 'react-router-dom';
import Background from './Background';
import ThemeToggle from './ThemeToggle';
import RefreshButton from './RefreshButton';
import PullToRefresh from './PullToRefresh';

/* The skip link works with hash routes: it moves focus instead of changing the URL. */
function skipToMain(event) {
  event.preventDefault();
  const main = document.querySelector('main');
  if (!main) return;
  if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
  main.focus();
}

/* Shared chrome for the portfolio and the projects pages. */
export default function SiteLayout() {
  return (
    <>
      <a className="skip-link" href="#main" onClick={skipToMain}>Skip to content</a>
      <Background />
      <RefreshButton />
      <ThemeToggle />
      <PullToRefresh onDone={() => window.location.reload()} />
      <Outlet />
    </>
  );
}
