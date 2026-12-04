/**
 * Real-browser interaction checks for /connections and the site header.
 *
 * Requires a running preview of `dist/` and a local Chrome. Drives Chrome over
 * the DevTools protocol so filters, deep links, the mobile sheet and the theme
 * toggle are exercised as a user would exercise them.
 *
 * Usage:
 *   node scripts/dev/check-interactions.mjs \
 *     --chrome "C:/Program Files/Google/Chrome/Application/chrome.exe" \
 *     --base http://127.0.0.1:4173
 */

import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const index = args.indexOf('--' + name);
  return index >= 0 ? args[index + 1] : fallback;
};

const chromePath = arg('chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe');
const base = arg('base', 'http://127.0.0.1:4173');
const port = Number(arg('port', '9455'));

const profile = mkdtempSync(join(tmpdir(), 'atlas-cdp-'));
const chrome = spawn(chromePath, [
  '--headless=new', '--disable-gpu', '--no-sandbox', '--disable-crash-reporter', '--disable-breakpad',
  '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
  `--user-data-dir=${profile}`, `--remote-debugging-port=${port}`, 'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let ws;
try {
  for (let attempt = 0; attempt < 100; attempt++) {
    try {
      if ((await fetch(`http://127.0.0.1:${port}/json/version`)).ok) break;
    } catch {
      /* Chrome is still starting. */
    }
    await sleep(150);
  }

  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const page = targets.find((target) => target.type === 'page');
  if (!page) throw new Error('Chrome exposed no page target');

  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve) => ws.addEventListener('open', resolve, { once: true }));

  let nextId = 1;
  const pending = new Map();
  ws.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      pending.get(message.id)(message.result);
      pending.delete(message.id);
    }
  });

  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const id = nextId++;
      pending.set(id, resolve);
      ws.send(JSON.stringify({ id, method, params }));
    });

  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
      userGesture: true,
    });
    return result.result?.value;
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false,
  });

  const results = {};
  const check = (name, condition, detail) => {
    results[name] = { pass: Boolean(condition), detail };
    console.log(`${condition ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`);
  };

  const navigate = async (url, waitForGraph = false) => {
    await send('Page.navigate', { url });
    await sleep(2600);
    if (waitForGraph) {
      for (let attempt = 0; attempt < 40; attempt++) {
        if (await evaluate("document.querySelectorAll('canvas').length > 0")) break;
        await sleep(250);
      }
      await sleep(900);
    }
  };

  await navigate(`${base}/connections?theme=dark`, true);
  const initial = await evaluate(`(() => ({
    counts: document.querySelector('[class*="counts"]')?.textContent ?? '',
    canvas: document.querySelectorAll('canvas').length,
    demo: document.body.textContent.includes('Museum-derived pilot network'),
  }))()`);
  check('graph canvas present', initial.canvas > 0, `canvas=${initial.canvas}`);
  check('pilot status notice visible', initial.demo);
  check('initial filter counts', /of \d+ entities/.test(initial.counts), initial.counts.trim());

  await evaluate(`(() => {
    const button = [...document.querySelectorAll('button[aria-pressed]')]
      .find((candidate) => candidate.textContent.trim() === 'Organization');
    button?.click();
    return Boolean(button);
  })()`);
  await sleep(500);
  const afterFilter = await evaluate(`document.querySelector('[class*="counts"]')?.textContent ?? ''`);
  check('entity filter changes counts', afterFilter !== initial.counts, `${initial.counts.trim()} -> ${afterFilter.trim()}`);

  await evaluate(`(() => {
    const button = [...document.querySelectorAll('button')].find((candidate) => candidate.textContent.trim() === 'List');
    button?.click();
    return Boolean(button);
  })()`);
  await sleep(600);
  const list = await evaluate(`({ tables: document.querySelectorAll('table').length, rows: document.querySelectorAll('tbody tr').length })`);
  check('list view renders tables', list.tables >= 2 && list.rows > 0, `tables=${list.tables} rows=${list.rows}`);

  await navigate(`${base}/connections?theme=dark&node=object:met-444408`, true);
  const inspector = await evaluate(`(() => ({
    heading: document.querySelector('aside h2')?.textContent ?? '',
    connections: [...document.querySelectorAll('h3')].find((h) => h.textContent.includes('Connections'))?.textContent ?? '',
  }))()`);
  check('deep link selects node', inspector.heading.includes('Astrolabe'), inspector.heading);
  check('inspector lists connections', /3/.test(inspector.connections), inspector.connections.trim());

  const search = await evaluate('location.search');
  check('selection is in URL', search.includes('node=object%3Amet-444408') || search.includes('node=object:met-444408'), search);

  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await navigate(`${base}/?theme=dark`);
  const menuBefore = await evaluate(`document.querySelector('[aria-controls="mobile-navigation"]')?.getAttribute('aria-expanded')`);
  await evaluate(`document.querySelector('[aria-controls="mobile-navigation"]')?.click()`);
  await sleep(500);
  const menuAfter = await evaluate(`(() => {
    const button = document.querySelector('[aria-controls="mobile-navigation"]');
    const sheet = document.getElementById('mobile-navigation');
    return { expanded: button?.getAttribute('aria-expanded'), links: sheet ? sheet.querySelectorAll('a').length : 0 };
  })()`);
  check('mobile menu opens with links', menuBefore === 'false' && menuAfter.expanded === 'true' && menuAfter.links >= 6, JSON.stringify(menuAfter));

  await evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
  await sleep(400);
  const closed = await evaluate(`document.getElementById('mobile-navigation') === null || document.querySelector('[aria-controls="mobile-navigation"]')?.getAttribute('aria-expanded') === 'false'`);
  check('mobile menu closes on Escape', Boolean(closed));

  const themeBefore = await evaluate('document.documentElement.dataset.theme');
  await evaluate(`document.querySelector('[aria-label^="Switch to"]')?.click()`);
  await sleep(400);
  const themeAfter = await evaluate('document.documentElement.dataset.theme');
  check('theme toggle changes palette', themeBefore !== themeAfter, `${themeBefore} -> ${themeAfter}`);

  const failed = Object.values(results).filter((result) => !result.pass).length;
  console.log(`\n${Object.keys(results).length - failed}/${Object.keys(results).length} checks passed`);
  process.exitCode = failed ? 1 : 0;
} finally {
  ws?.close();
  chrome.kill();
  try {
    rmSync(profile, { recursive: true, force: true });
  } catch {
    /* The profile may still be locked by Chrome on Windows. */
  }
}
