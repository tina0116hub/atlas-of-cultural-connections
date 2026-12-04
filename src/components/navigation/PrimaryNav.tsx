import { NavLink } from 'react-router-dom';
import { NAV_ITEMS } from '../../app/site-config';
import styles from './PrimaryNav.module.css';

interface PrimaryNavProps {
  variant?: 'desktop' | 'mobile';
  onNavigate?: () => void;
}

/** Primary module navigation, shared by the desktop bar and the mobile sheet. */
export function PrimaryNav({ variant = 'desktop', onNavigate }: PrimaryNavProps) {
  const isMobile = variant === 'mobile';

  return (
    <nav aria-label="Primary" className={isMobile ? styles.mobile : styles.desktop}>
      <ul className={styles.list}>
        {NAV_ITEMS.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                [styles.link, isMobile ? styles.linkMobile : '', isActive ? styles.active : '']
                  .filter(Boolean)
                  .join(' ')
              }
            >
              <span className={styles.label}>{item.label}</span>
              {isMobile ? <span className={styles.hint}>{item.hint}</span> : null}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
