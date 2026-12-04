import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom';
import styles from './status-page.module.css';

/**
 * Route-level error boundary. Internal details are shown only in development;
 * a public build says what happened without exposing implementation details.
 */
export function ErrorPage() {
  const error = useRouteError();

  const detail = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Unknown error';

  return (
    <section className={styles.wrap}>
      <div className={`container ${styles.inner}`}>
        <p className="eyebrow">Error</p>
        <h1 className={styles.title}>Something interrupted the atlas</h1>
        <p className={styles.text}>
          The page could not be displayed. Reloading usually helps; if it persists, the data
          manifest or a dataset file may be missing.
        </p>
        {import.meta.env.DEV ? <pre className={styles.detail}>{detail}</pre> : null}
        <Link to="/" className={styles.link}>
          Return to the front page
        </Link>
      </div>
    </section>
  );
}
