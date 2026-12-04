#!/usr/bin/env node
/**
 * Build-time asset: world land silhouette for the hero map.
 *
 * Source: Natural Earth 1:110m land (public domain), fetched once and cached
 * under `.cache/natural-earth/`. The output is a static, dependency-free SVG in
 * `public/images/` so the site never needs tile servers, API keys or runtime
 * network access.
 *
 * Projection: equirectangular, clipped to latitude 84°N–58°S (Antarctica is
 * omitted so the frame stays editorial rather than cartographic-complete).
 * The SVG viewBox and the projection constants are exported in the printed
 * summary and mirrored by `src/components/maps/world-projection.ts`; if you
 * change them here, change them there too.
 *
 * Usage: node scripts/export/build-world-map.mjs [--tolerance 0.35]
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const SOURCE_URL =
  'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson';
const USER_AGENT = 'ATLAS-OF-CULTURAL-CONNECTIONS/0.3 (build-time map asset)';
const CACHE_DIR = path.join('.cache', 'natural-earth');
const CACHE_FILE = path.join(CACHE_DIR, 'ne_110m_land.geojson');
const OUT_FILE = path.join('public', 'images', 'world-map.svg');

const LON_LEFT = -180;
const LON_RIGHT = 180;
const LAT_TOP = 84;
const LAT_BOTTOM = -58;
const WIDTH = 1000;
const HEIGHT = Math.round((WIDTH * (LAT_TOP - LAT_BOTTOM)) / (LON_RIGHT - LON_LEFT));

const toleranceIndex = process.argv.indexOf('--tolerance');
const TOLERANCE = toleranceIndex !== -1 ? Number(process.argv[toleranceIndex + 1]) : 0.35;

const project = ([lon, lat]) => [
  ((lon - LON_LEFT) / (LON_RIGHT - LON_LEFT)) * WIDTH,
  ((LAT_TOP - lat) / (LAT_TOP - LAT_BOTTOM)) * HEIGHT,
];

/** Ramer–Douglas–Peucker, in projected pixel space. */
function simplify(points, epsilon) {
  if (points.length < 3) return points;

  const sqEpsilon = epsilon * epsilon;
  const sqSegmentDistance = (point, start, end) => {
    let x = start[0];
    let y = start[1];
    let dx = end[0] - x;
    let dy = end[1] - y;

    if (dx !== 0 || dy !== 0) {
      const t = ((point[0] - x) * dx + (point[1] - y) * dy) / (dx * dx + dy * dy);
      if (t > 1) {
        x = end[0];
        y = end[1];
      } else if (t > 0) {
        x += dx * t;
        y += dy * t;
      }
    }

    dx = point[0] - x;
    dy = point[1] - y;
    return dx * dx + dy * dy;
  };

  const result = [points[0]];
  const stack = [[0, points.length - 1]];

  while (stack.length) {
    const [first, last] = stack.pop();
    let maxDistance = 0;
    let index = -1;

    for (let i = first + 1; i < last; i += 1) {
      const distance = sqSegmentDistance(points[i], points[first], points[last]);
      if (distance > maxDistance) {
        maxDistance = distance;
        index = i;
      }
    }

    if (maxDistance > sqEpsilon && index !== -1) {
      stack.push([first, index], [index, last]);
    } else {
      result.push(points[last]);
    }
  }

  return result;
}

async function loadSource() {
  await mkdir(CACHE_DIR, { recursive: true });

  try {
    const cached = await readFile(CACHE_FILE, 'utf8');
    console.log('Using cached Natural Earth file:', CACHE_FILE);
    return JSON.parse(cached);
  } catch {
    console.log('Downloading', SOURCE_URL);
    const response = await fetch(SOURCE_URL, { headers: { 'User-Agent': USER_AGENT } });
    if (!response.ok) throw new Error(`Download failed: ${response.status}`);
    const text = await response.text();
    await writeFile(CACHE_FILE, text, 'utf8');
    return JSON.parse(text);
  }
}

function ringToPath(ring, before, after) {
  const projected = ring.map(project);
  const closed =
    projected.length > 1 &&
    projected[0][0] === projected[projected.length - 1][0] &&
    projected[0][1] === projected[projected.length - 1][1];

  const points = simplify(closed ? projected.slice(0, -1) : projected, TOLERANCE);
  if (points.length < 3) return { before, after, points: 0 };

  const [first, ...rest] = points;
  let d = `M${first[0].toFixed(1)} ${first[1].toFixed(1)}`;
  for (const point of rest) d += `L${point[0].toFixed(1)} ${point[1].toFixed(1)}`;
  d += 'Z';

  return { before, after, points: points.length, d };
}

const geojson = await loadSource();
const features = geojson.features ?? [];

let beforePoints = 0;
let afterPoints = 0;
const paths = [];

for (const feature of features) {
  const geometry = feature.geometry;
  if (!geometry) continue;

  const polygons =
    geometry.type === 'Polygon'
      ? [geometry.coordinates]
      : geometry.type === 'MultiPolygon'
        ? geometry.coordinates
        : [];

  for (const polygon of polygons) {
    for (const ring of polygon) {
      beforePoints += ring.length;
      const result = ringToPath(ring, 0, 0);
      afterPoints += result.points;
      if (result.d) paths.push(result.d);
    }
  }
}

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<!--
  World land silhouette for the ATLAS hero map.
  Source: Natural Earth 1:110m land (public domain), naturalearthdata.com
  Projection: equirectangular, lon -180..180, lat 84..-58.
  Generated by scripts/export/build-world-map.mjs - do not edit by hand.
-->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="presentation">
  <path fill="#ffffff" fill-rule="evenodd" d="${paths.join('')}"/>
</svg>
`;

await mkdir(path.dirname(OUT_FILE), { recursive: true });
await writeFile(OUT_FILE, svg, 'utf8');

const bytes = Buffer.byteLength(svg);
console.log(`rings: ${paths.length}`);
console.log(`points: ${beforePoints} -> ${afterPoints} (${Math.round((afterPoints / beforePoints) * 100)}%)`);
console.log(`viewBox: 0 0 ${WIDTH} ${HEIGHT} | lat ${LAT_TOP}..${LAT_BOTTOM}`);
console.log(`written: ${OUT_FILE} (${Math.round(bytes / 1024)} kB)`);
