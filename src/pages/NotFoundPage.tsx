import { Link } from 'react-router-dom';
import styles from './status-page.module.css';

/** Shown for any route the atlas does not define yet. */
export function NotFoundPage() {
  return (
    <section className={styles.wrap}>
      <div className={`container ${styles.inner}`}>
        <p className="eyebrow">404 · Not found</p>
        <h1 className={styles.title}>This page is not on the map yet</h1>
        <p className={styles.text}>
          The atlas is still being charted. Only the front page exists in this first phase; the
          database, exhibitions, network and map views are built in later phases.
        </p>
        <Link to="/" className={styles.link}>
          Return to the front page
        </Link>
      </div>
    </section>
  );
}
