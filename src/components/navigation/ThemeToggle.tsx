import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import styles from './ThemeToggle.module.css';

/** Switches between the ink (dark) and parchment (light) palettes. */
export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';

  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={toggle}
      data-theme={theme}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
    >
      <span className={styles.icon} data-active={theme === 'dark'}>
        <Moon size={15} strokeWidth={1.6} aria-hidden="true" />
      </span>
      <span className={styles.icon} data-active={theme === 'light'}>
        <Sun size={15} strokeWidth={1.6} aria-hidden="true" />
      </span>
    </button>
  );
}
