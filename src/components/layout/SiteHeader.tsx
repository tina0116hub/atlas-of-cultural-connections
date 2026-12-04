import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SITE } from '../../app/site-config';
import { pickLocalized } from '../../utils/localize';
import { PrimaryNav } from '../navigation/PrimaryNav';
import { ThemeToggle } from '../navigation/ThemeToggle';
import styles from './SiteHeader.module.css';

/** Site-wide header: wordmark, module navigation, theme switch and mobile sheet. */
export function SiteHeader() {
  const chineseName = pickLocalized(SITE.nameTranslations, 'zh-Hans');
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className={styles.header}>
      <div className={`container container--wide ${styles.inner}`}>
        <Link to="/" className={styles.brand} aria-label={`${SITE.name} — home`}>
          <span className={styles.mark} aria-hidden="true">
            <svg viewBox="0 0 32 32" width="26" height="26" fill="none">
              <circle cx="16" cy="16" r="11.5" stroke="currentColor" strokeWidth="1.1" />
              <ellipse cx="16" cy="16" rx="5.2" ry="11.5" stroke="currentColor" strokeWidth="0.8" opacity="0.75" />
              <path d="M4.5 16h23M6.5 9.5h19M6.5 22.5h19" stroke="currentColor" strokeWidth="0.7" opacity="0.55" />
              <circle cx="21.6" cy="9.6" r="2.1" fill="currentColor" />
              <circle cx="11" cy="21.4" r="1.6" fill="var(--color-teal)" />
            </svg>
          </span>
          <span className={styles.wordmark}>
            <span className={styles.name}>{SITE.name}</span>
            <span className={styles.shortName}>Atlas</span>
            {chineseName ? (
              <span className={styles.local} lang="zh-Hans">
                {chineseName}
              </span>
            ) : null}
          </span>
        </Link>

        <div className={styles.nav}>
          <PrimaryNav />
        </div>

        <div className={styles.actions}>
          <ThemeToggle />
          <button
            type="button"
            className={styles.menuButton}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={18} strokeWidth={1.6} aria-hidden="true" /> : <Menu size={18} strokeWidth={1.6} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div id="mobile-navigation" className={styles.sheet}>
          <div className={`container ${styles.sheetInner}`}>
            <PrimaryNav variant="mobile" onNavigate={() => setMenuOpen(false)} />
            <p className={styles.sheetNote}>
              {SITE.subtitle}
              <span aria-hidden="true"> · </span>
              {SITE.statusLabel}
            </p>
          </div>
        </div>
      ) : null}
    </header>
  );
}
