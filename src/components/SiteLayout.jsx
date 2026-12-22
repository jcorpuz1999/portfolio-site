import { Outlet } from 'react-router-dom';
import Background from './Background';
import ThemeToggle from './ThemeToggle';

/* Shared chrome for the portfolio and the projects pages. */
export default function SiteLayout() {
  return (
    <>
      <Background />
      <ThemeToggle />
      <Outlet />
    </>
  );
}
