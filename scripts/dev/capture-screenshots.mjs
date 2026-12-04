#!/usr/bin/env node
/**
 * Documentation screenshot harness.
 *
 * Drives headless Chrome over the DevTools Protocol with real device metrics,
 * which is the only reliable way to check 390 px layouts (Chrome clamps a plain
 * `--window-size` on Windows). No dependencies: uses the built-in WebSocket.
 *
 * Usage:
 *   node scripts/dev/capture-screenshots.mjs \
 *     --chrome "C:/path/to/chrome.exe" \
 *     --base http://127.0.0.1:4173 \
 *     --out docs/assets
 *
 * The site must already be served (any static server on --base).
 */

import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const argv = process.argv.slice(2);
const arg = (name, fallback) => {
  const index = argv.indexOf(`--${name}`);
  return index !== -1 ? argv[index + 1] : fallback;
};

const chromePath = arg('chrome');
const base = arg('base', 'http://127.0.0.1:4173');
const outDir = arg('out', 'docs/assets');
const port = Number(arg('port', '9333'));

if (!chromePath) {
  console.error('Missing --chrome <path to chrome.exe>');
  process.exit(2);
}

const preset = arg('preset', 'default');

const DEFAULT_SHOTS = [
  { name: 'home-dark', url: '/?theme=dark', width: 1440, height: 900, dpr: 1, fullPage: true },
  { name: 'home-light', url: '/?theme=light', width: 1440, height: 900, dpr: 1, fullPage: true },
  { name: 'home-mobile', url: '/?theme=dark', width: 390, height: 844, dpr: 1, fullPage: true },
  { name: 'connections-dark', url: '/connections?theme=dark', width: 1440, height: 1000, dpr: 1, fullPage: false, waitForGraph: true },
  { name: 'connections-inspector', url: '/connections?theme=dark&node=place:samarkand', width: 1440, height: 1000, dpr: 1, fullPage: false, waitForGraph: true },
  { name: 'connections-mobile', url: '/connections?theme=dark', width: 390, height: 844, dpr: 2, fullPage: false, waitForGraph: true },
];

/** Phase 02C acceptance set: six real captures at the sizes in the brief. */
const PHASE_02C_SHOTS = [
  { name: '01-home-desktop', url: '/?theme=dark', width: 1440, height: 900, dpr: 1, fullPage: false },
  { name: '02-home-full', url: '/?theme=dark', width: 1440, height: 900, dpr: 1, fullPage: true },
  { name: '03-connections-desktop', url: '/connections?theme=dark', width: 1440, height: 900, dpr: 1, fullPage: false, waitForGraph: true },
  { name: '04-connections-inspector', url: '/connections?theme=dark&node=place:samarkand', width: 1440, height: 900, dpr: 1, fullPage: false, waitForGraph: true },
  { name: '05-connections-mobile', url: '/connections?theme=dark', width: 390, height: 844, dpr: 2, fullPage: false, waitForGraph: true },
  { name: '06-home-light', url: '/?theme=light', width: 1440, height: 900, dpr: 1, fullPage: false },
];

/** Phase 03 acceptance set: published Database/Explore/Connections. */
const PHASE_03_SHOTS = [
  { name: '01-database-desktop', url: '/database?theme=dark', width: 1440, height: 900, dpr: 1, fullPage: false },
  { name: '02-database-record', url: '/database?theme=dark&entity=object%3Amet-444408', width: 1440, height: 900, dpr: 1, fullPage: false },
  { name: '03-connections-published', url: '/connections?theme=dark', width: 1440, height: 900, dpr: 1, fullPage: false, waitForGraph: true },
  { name: '04-connections-evidence', url: '/connections?theme=dark&edge=rel%3Amet-444408-held-by', width: 1440, height: 900, dpr: 1, fullPage: false, waitForGraph: true },
  { name: '05-explore', url: '/explore?theme=dark', width: 1440, height: 900, dpr: 1, fullPage: false },
  { name: '06-database-mobile', url: '/database?theme=dark', width: 390, height: 844, dpr: 2, fullPage: false },
  { name: '07-database-light', url: '/database?theme=light', width: 1440, height: 900, dpr: 1, fullPage: false },
  { name: '08-home-desktop', url: '/?theme=dark', width: 1440, height: 900, dpr: 1, fullPage: false },
  { name: '09-home-mobile', url: '/?theme=dark', width: 390, height: 844, dpr: 2, fullPage: false },
  { name: '10-explore-mobile', url: '/explore?theme=dark', width: 390, height: 844, dpr: 2, fullPage: false },
  { name: '11-connections-mobile', url: '/connections?theme=dark', width: 390, height: 844, dpr: 2, fullPage: false, waitForGraph: true },
];

/** Phase 04B acceptance set: Research page and its two themes. */
const PHASE_04B_SHOTS = [
  { name: '12-research-hero', url: '/research?theme=dark', width: 1440, height: 900, dpr: 1, fullPage: false },
  { name: '13-research-paper', url: '/research?theme=dark', width: 1440, height: 1000, dpr: 1, fullPage: false, scrollTo: '#paper' },
  { name: '13b-research-paper-detail', url: '/research?theme=dark', width: 1440, height: 1000, dpr: 1, fullPage: false, scrollTo: '#paper', scrollOffset: 720 },
  { name: '14-research-tea', url: '/research?theme=dark', width: 1440, height: 1000, dpr: 1, fullPage: false, scrollTo: '#tea' },
  { name: '14b-research-tea-detail', url: '/research?theme=dark', width: 1440, height: 1000, dpr: 1, fullPage: false, scrollTo: '#tea', scrollOffset: 560 },
  { name: '15-research-mobile', url: '/research?theme=dark', width: 390, height: 844, dpr: 2, fullPage: false },
  { name: '16-research-mobile-paper', url: '/research?theme=dark', width: 390, height: 900, dpr: 2, fullPage: false, scrollTo: '#paper' },
  { name: '17-research-mobile-tea', url: '/research?theme=dark', width: 390, height: 900, dpr: 2, fullPage: false, scrollTo: '#tea' },
  { name: '18-home-desktop', url: '/?theme=dark', width: 1440, height: 900, dpr: 1, fullPage: false },
];

/** Phase 05 final acceptance set: all seven routes, desktop plus mobile. */
const PHASE_05_SHOTS = [
  { name: '01-home-desktop', url: '/?theme=dark', width: 1440, height: 900, dpr: 1, fullPage: false },
  { name: '02-explore-desktop', url: '/explore?theme=dark', width: 1440, height: 1000, dpr: 1, fullPage: false },
  { name: '03-database-desktop', url: '/database?theme=dark', width: 1440, height: 900, dpr: 1, fullPage: false },
  { name: '04-connections-desktop', url: '/connections?theme=dark', width: 1440, height: 950, dpr: 1, fullPage: false, waitForGraph: true },
  { name: '05-museum-desktop', url: '/museum?theme=dark', width: 1440, height: 1000, dpr: 1, fullPage: false },
  { name: '06-timeline-desktop', url: '/timeline?theme=dark', width: 1440, height: 1000, dpr: 1, fullPage: false },
  { name: '07-research-desktop', url: '/research?theme=dark', width: 1440, height: 900, dpr: 1, fullPage: false },
  { name: '08-home-mobile', url: '/?theme=dark', width: 390, height: 844, dpr: 2, fullPage: false },
  { name: '09-connections-mobile', url: '/connections?theme=dark', width: 390, height: 844, dpr: 2, fullPage: false, waitForGraph: true },
  { name: '10-research-mobile', url: '/research?theme=dark', width: 390, height: 844, dpr: 2, fullPage: false },
];

const SHOTS = preset === 'phase-02c' ? PHASE_02C_SHOTS : preset === 'phase-03' ? PHASE_03_SHOTS : preset === 'phase-04b' ? PHASE_04B_SHOTS : preset === 'phase-05' ? PHASE_05_SHOTS : DEFAULT_SHOTS;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const chromeArgs = [
  '--headless=new',
  '--disable-gpu',
  '--no-sandbox',
  '--disable-crash-reporter',
  '--disable-breakpad',
  '--hide-scrollbars',
  '--no-first-run',
  '--no-default-browser-check',
  '--disable-features=Translate,MediaRouter',
  `--user-data-dir=${path.resolve('.cache/chrome-cdp')}`,
  `--remote-debugging-port=${port}`,
  'about:blank',
];

const chrome = spawn(chromePath, chromeArgs, { stdio: 'ignore' });

async function waitForDevtools() {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (response.ok) return;
    } catch {
      // not up yet
    }
    await sleep(150);
  }
  throw new Error('Chrome DevTools endpoint did not start');
}

await waitForDevtools();

const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = targets.find((target) => target.type === 'page');
if (!page) throw new Error('No page target');

const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});

let nextId = 1;
const pending = new Map();
const waiters = new Map();

socket.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(`${message.error.message} (${message.error.code})`));
    else resolve(message.result);
    return;
  }
  if (message.method) {
    const list = waiters.get(message.method);
    if (list && list.length) list.shift()(message.params);
  }
});

const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });

const waitForEvent = (method, timeout = 20000) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout waiting for ${method}`)), timeout);
    const list = waiters.get(method) ?? [];
    list.push((params) => {
      clearTimeout(timer);
      resolve(params);
    });
    waiters.set(method, list);
  });

const evaluate = async (expression, awaitPromise = true) => {
  const result = await send('Runtime.evaluate', {
    expression,
    awaitPromise,
    returnByValue: true,
    userGesture: true,
  });
  return result.result?.value;
};

await send('Page.enable');
await send('Runtime.enable');
await mkdir(outDir, { recursive: true });

for (const shot of SHOTS) {
  await send('Emulation.setDeviceMetricsOverride', {
    width: shot.width,
    height: shot.height,
    deviceScaleFactor: shot.dpr,
    mobile: shot.width < 600,
  });

  const loaded = waitForEvent('Page.loadEventFired');
  await send('Page.navigate', { url: `${base}${shot.url}` });
  await loaded;

  await evaluate(`new Promise((resolve) => {
    const start = Date.now();
    const check = () => {
      const ready = document.readyState === 'complete';
      const graphReady = ${shot.waitForGraph ? "document.querySelectorAll('canvas').length > 0" : 'true'};
      if ((ready && graphReady) || Date.now() - start > 15000) {
        setTimeout(resolve, 900);
      } else {
        setTimeout(check, 120);
      }
    };
    check();
  })`);

  await evaluate('window.scrollTo(0, 0)');
  await sleep(650);

  let scrollY = 0;
  if (shot.scrollTo) {
    scrollY = await evaluate(`(() => {
      const target = document.querySelector(${JSON.stringify(shot.scrollTo)});
      if (!target) return 0;
      target.scrollIntoView({ block: 'start' });
      if (${Number(shot.scrollOffset ?? 0)}) window.scrollBy(0, ${Number(shot.scrollOffset ?? 0)});
      return Math.round(window.scrollY);
    })()`);
    await sleep(650);
  }

  await evaluate(`new Promise((resolve) => {
    const images = [...document.images];
    const pending = images.filter((image) => !image.complete);
    if (!pending.length) return resolve(true);
    let remaining = pending.length;
    const finish = () => { remaining -= 1; if (remaining <= 0) resolve(true); };
    for (const image of pending) {
      image.addEventListener('load', finish, { once: true });
      image.addEventListener('error', finish, { once: true });
    }
    setTimeout(() => resolve(true), 6000);
  })`);

  const metrics = await send('Page.getLayoutMetrics');
  const content = metrics.cssContentSize ?? metrics.contentSize;
  const width = Math.ceil(content.width);
  const height = Math.ceil(shot.fullPage ? Math.min(content.height, 12000) : shot.height);

  const screenshot = await send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: Boolean(shot.fullPage),
    clip: { x: 0, y: shot.fullPage ? 0 : scrollY, width, height, scale: 1 },
  });

  const file = path.join(outDir, `${shot.name}.png`);
  await writeFile(file, Buffer.from(screenshot.data, 'base64'));
  console.log(`${shot.name.padEnd(24)} ${width}x${height} -> ${file}`);
}

socket.close();
chrome.kill();
await sleep(300);
console.log('done');
