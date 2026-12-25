import { lazy, Suspense, useEffect } from 'react';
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

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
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
        <ScrollToTop />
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
