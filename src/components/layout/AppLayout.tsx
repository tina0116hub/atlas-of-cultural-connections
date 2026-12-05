import { Outlet, useLocation } from 'react-router-dom';
import { usePageMotion } from '../../hooks/usePageMotion';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import styles from './AppLayout.module.css';

/** Shared page frame: skip link, header, content outlet, footer. */
export function AppLayout() {
  const { pathname } = useLocation();
  usePageMotion();

  return (
    <div className={styles.shell}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main key={pathname} id="main-content" className={styles.main} tabIndex={-1}>
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
