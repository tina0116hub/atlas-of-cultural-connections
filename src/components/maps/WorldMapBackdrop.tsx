import type { CSSProperties } from 'react';
import { WORLD } from './world-projection';
import styles from './WorldMapBackdrop.module.css';

/**
 * Decorative world silhouette only.
 *
 * No city points, coordinates or routes are drawn here. They would imply a
 * historical geography that the current evidence does not support. The map is
 * a visual texture, hidden from assistive technology; the data-bearing maps
 * live on the Explore and Research pages.
 */
export function WorldMapBackdrop() {
  const mapStyle = {
    '--world-map-url': `url("${import.meta.env.BASE_URL}images/world-map.svg")`,
  } as CSSProperties;

  return (
    <div className={styles.backdrop} aria-hidden="true">
      <div className={styles.frame}>
        <div className={styles.land} style={mapStyle} />
        <svg
          className={styles.overlay}
          viewBox={`0 0 ${WORLD.width} ${WORLD.height}`}
          preserveAspectRatio="none"
          focusable="false"
        >
          <g className={styles.arcs} />
        </svg>
      </div>
      <div className={styles.vignette} />
    </div>
  );
}
