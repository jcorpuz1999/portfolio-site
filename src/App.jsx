import { lazy, Suspense, useEffect, useRef } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import './index.css';
import SiteLayout from './components/SiteLayout';
import PortfolioPage from './pages/PortfolioPage';

/* Demos load on demand, so the portfolio itself stays light. */
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'));
const EmailDemoPage = lazy(() => import('./pages/EmailDemoPage'));
const AdminApp = lazy(() => import('./demos/admin/AdminApp'));
const ShopApp = lazy(() => import('./demos/shop/ShopApp'));

/*
 * On every page change: scroll to the top and, if the link that was used has disappeared
 * (so focus fell back to the page), move focus to the new page's heading. Keyboard and
 * screen reader users then start at the top of the new page instead of losing their place.
 */
function RouteChange() {
  const { pathname } = useLocation();
  const first = useRef(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (first.current) { first.current = false; return undefined; }

    let tries = 0;
    let timer = 0;
    const focusNew = () => {
      if (document.activeElement && document.activeElement !== document.body) return;
      const main = document.querySelector('main');
      if (!main) {
        if (tries++ < 20) timer = window.setTimeout(focusNew, 100);
        return;
      }
      const target = main.querySelector('h1') || main;
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    };
    timer = window.setTimeout(focusNew, 60);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return null;
}

function Loading() {
  return (
    <div className="route-loading" role="status" aria-label="Loading">
      <span className="route-loading__bar" />
    </div>
  );
}

/*
 * Hash routes (#/projects) because GitHub Pages cannot rewrite
 * unknown paths back to index.html.
 */
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <RouteChange />
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route element={<SiteLayout />}>
              <Route index element={<PortfolioPage />} />
              <Route path="projects" element={<ProjectsPage />} />
              <Route path="projects/email" element={<EmailDemoPage />} />
            </Route>
            <Route path="projects/admin/*" element={<AdminApp />} />
            <Route path="projects/shop/*" element={<ShopApp />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </HashRouter>
    </MotionConfig>
  );
}
