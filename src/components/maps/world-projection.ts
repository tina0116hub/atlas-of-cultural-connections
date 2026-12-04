/**
 * Equirectangular projection shared by the hero map and any future map view.
 *
 * The constants MUST match `scripts/export/build-world-map.mjs`; the build
 * script prints the same viewBox and latitude range. The SVG is 1000 x 394
 * units for lon -180..180 and lat 84..-58.
 */

export const WORLD = {
  width: 1000,
  height: 394,
  lonLeft: -180,
  lonRight: 180,
  latTop: 84,
  latBottom: -58,
} as const;

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** Longitude/latitude (WGS 84) to SVG user units. */
export function projectLonLat(longitude: number, latitude: number): Point {
  return {
    x: ((longitude - WORLD.lonLeft) / (WORLD.lonRight - WORLD.lonLeft)) * WORLD.width,
    y: ((WORLD.latTop - latitude) / (WORLD.latTop - WORLD.latBottom)) * WORLD.height,
  };
}

/**
 * A gently curved connection between two points.
 *
 * The control point sits above the chord, which reads as a route rather than a
 * cable and keeps overlapping arcs legible on a small map.
 */
export function arcPath(from: Point, to: Point, curvature = 0.22): string {
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  const offset = Math.min(70, length * curvature);

  // Perpendicular offset; sign chosen so the curve bows upward (towards -y).
  const normalX = -dy / length;
  const normalY = dx / length;
  const controlX = midX + normalX * offset;
  const controlY = midY + normalY * offset;

  return `M${from.x.toFixed(1)} ${from.y.toFixed(1)}Q${controlX.toFixed(1)} ${controlY.toFixed(1)} ${to.x.toFixed(1)} ${to.y.toFixed(1)}`;
}
