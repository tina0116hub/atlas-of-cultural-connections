import type { CSSProperties } from 'react';
import { WORLD } from './world-projection';
import styles from './WorldMapBackdrop.module.css';

/**
 * Decorative world silhouette and an abstract light network.
 *
 * The points and links are intentionally non-geographic. They are a visual
 * texture, not cities, coordinates or historical routes. No data-bearing map
 * is drawn here; those records remain on Explore and Research.
 */
const NETWORK_NODES = [
  [118, 188],
  [228, 112],
  [342, 190],
  [438, 96],
  [548, 155],
  [648, 88],
  [742, 205],
  [846, 130],
  [922, 238],
  [302, 288],
  [612, 272],
  [790, 318],
] as const;

const NETWORK_LINKS = [
  [0, 1],
  [0, 2],
  [1, 4],
  [2, 3],
  [2, 9],
  [3, 5],
  [4, 6],
  [5, 7],
  [6, 8],
  [7, 8],
  [4, 10],
  [6, 10],
  [10, 11],
  [9, 10],
] as const;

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
          <g className={styles.network}>
            {NETWORK_LINKS.map(([from, to]) => {
              const start = NETWORK_NODES[from];
              const end = NETWORK_NODES[to];
              return (
                <line
                  key={`${from}-${to}`}
                  x1={start[0]}
                  y1={start[1]}
                  x2={end[0]}
                  y2={end[1]}
                  className={styles.networkLine}
                />
              );
            })}
            {NETWORK_NODES.map(([x, y], index) => (
              <circle
                key={`${x}-${y}`}
                cx={x}
                cy={y}
                r={index % 3 === 0 ? 2.1 : 1.35}
                className={styles.networkNode}
                style={{ animationDelay: `${(index % 5) * 0.7}s` }}
              />
            ))}
          </g>
        </svg>
      </div>
      <div className={styles.vignette} />
    </div>
  );
}
