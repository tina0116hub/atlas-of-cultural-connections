/**
 * Real-browser verification for the ATLAS homepage network.
 *
 * Usage:
 *   1. Serve a production build (for example: python -m http.server 4173 --directory dist).
 *   2. Start Chrome with remote debugging on a local port.
 *   3. APP_URL=http://127.0.0.1:4173/ CDP_PORT=9222 node scripts/verification/verify_homepage_network.mjs
 *
 * The script uses real Chrome DevTools mouse events against the actual canvas
 * and reads only public browser state (window.__ATLAS_STATS__ / __ATLAS_GRAPH__).
 * It verifies 1,000 nodes, 4,344 relations, both real components, labels,
 * node sizes, cache behavior, deterministic layout, search/filter/reset, and
 * the existing zoom / pan / click / fit interactions.
 */

const APP_URL = process.env.APP_URL ?? 'http://127.0.0.1:4173/';
const CDP_PORT = process.env.CDP_PORT ?? '9222';

const target = await (
  await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' })
).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
let nextId = 1;
const pending = new Map();
const consoleErrors = [];
const pageErrors = [];

ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.id) {
    const entry = pending.get(message.id);
    if (!entry) return;
    pending.delete(message.id);
    if (message.error) entry.reject(new Error(JSON.stringify(message.error)));
    else entry.resolve(message.result);
    return;
  }
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
    consoleErrors.push(message.params.args.map((arg) => arg.value ?? arg.description ?? '').join(' '));
  }
  if (message.method === 'Runtime.exceptionThrown') {
    pageErrors.push(message.params.exceptionDetails?.text ?? 'exception');
  }
};

await new Promise((resolve, reject) => {
  ws.onopen = resolve;
  ws.onerror = reject;
});

function send(method, params = {}) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  return result.result.value;
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const checks = [];
function check(name, condition, detail = '') {
  checks.push({ name, pass: Boolean(condition), detail });
}

async function waitForGraph(timeout = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      if (await evaluate('Boolean(window.__ATLAS_CY__ && window.__ATLAS_GRAPH__?.nodeCount === 1000)')) return;
    } catch {
      // Page is still navigating.
    }
    await wait(200);
  }
  throw new Error('graph did not become ready');
}

async function waitForVisibleNodes(count, timeout = 8000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const value = await evaluate('window.__ATLAS_STATS__?.defaultNodes ?? null');
    if (value === count) return true;
    await wait(120);
  }
  return false;
}

async function waitForRelations(count, timeout = 8000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const value = await evaluate('window.__ATLAS_STATS__?.defaultRelations ?? null');
    if (value === count) return true;
    await wait(120);
  }
  return false;
}

async function canvasRect() {
  return evaluate(`(() => {
    const r = document.querySelector('div[aria-label="关系网络"]').getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  })()`);
}

async function clickAt(x, y) {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 });
  await wait(350);
}

async function clickButtonByText(text) {
  const ok = await evaluate(`(() => {
    const button = [...document.querySelectorAll('button')].find((item) => item.textContent.trim() === ${JSON.stringify(text)});
    if (!button) return false;
    button.click();
    return true;
  })()`);
  check(`button present: ${text}`, ok);
  await wait(300);
}

async function clickSelector(selector) {
  const ok = await evaluate(`(() => {
    const button = document.querySelector(${JSON.stringify(selector)});
    if (!button) return false;
    button.click();
    return true;
  })()`);
  check(`button present: ${selector}`, ok);
  await wait(300);
}

async function setSearch(value) {
  const ok = await evaluate(`(() => {
    const input = document.querySelector('input[type="search"]');
    if (!input) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(input, ${JSON.stringify(value)});
    input.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  })()`);
  check('search input present', ok);
  await wait(300);
}

async function resetAll() {
  await clickButtonByText('清除全部筛选');
  await wait(600);
}

await send('Runtime.enable');
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: APP_URL });
await waitForGraph();
await evaluate('localStorage.clear()');
await send('Page.reload', { ignoreCache: true });
await waitForGraph();
await wait(900);

// Full data and graph invariants.
const initial = await evaluate(`(() => {
  const g = window.__ATLAS_GRAPH__;
  const cy = window.__ATLAS_CY__;
  const positions = cy.nodes().map((node) => ({ id: node.id(), x: node.position().x, y: node.position().y }));
  const xs = positions.map((p) => p.x);
  const ys = positions.map((p) => p.y);
  const bins = new Map();
  for (const x of xs) {
    const key = Math.round(x / 80);
    bins.set(key, (bins.get(key) ?? 0) + 1);
  }
  return {
    stats: window.__ATLAS_STATS__,
    graph: {
      nodeCount: g.nodeCount, edgeCount: g.edgeCount, componentCount: g.componentCount,
      componentSizes: g.componentSizes, isolatedCount: g.isolatedCount, communityCount: g.communityCount,
      modularity: g.modularity, overlapPairs: g.overlapPairs, layoutMs: g.layoutMs,
      positionsCount: Object.keys(g.positions).length, degreesCount: Object.keys(g.degrees).length,
      sizesCount: Object.keys(g.sizes).length, sizeMin: Math.min(...Object.values(g.sizes)),
      sizeMax: Math.max(...Object.values(g.sizes)), degreeMin: Math.min(...Object.values(g.degrees)),
      degreeMax: Math.max(...Object.values(g.degrees)), zoom: g.zoom, showingLabels: g.showingLabels,
      cached: g.cached, componentLegend: document.body.innerText.includes('真实连通分量'),
    },
    cy: {
      nodes: cy.nodes().length,
      edges: cy.edges().length,
      hiddenNodes: cy.nodes('.is-hidden').length,
      hiddenEdges: cy.edges('.is-hidden').length,
      aicPlaceholders: cy.nodes().filter((node) => node.data('museum') === 'org:art-institute-of-chicago' && String(node.data('thumb')).startsWith('data:image/svg+xml')).length,
      visibleNodeMuseums: [...new Set(cy.nodes().map((node) => node.data('museum')))].sort(),
      topLabels: cy.nodes('.show-label').map((node) => ({ id: node.id(), museum: node.data('museum'), name: node.data('name') })),
    },
    layout: {
      width: Math.max(...xs) - Math.min(...xs),
      height: Math.max(...ys) - Math.min(...ys),
      largestXBin: Math.max(...bins.values()),
    },
    positions,
  };
})()`);

check('stats total artifacts 1000', initial.stats.artifacts === 1000, String(initial.stats.artifacts));
check('stats total relations 4344', initial.stats.relations === 4344, String(initial.stats.relations));
check('museum counts', initial.stats.museumCounts['org:cleveland-museum-of-art'] === 442
  && initial.stats.museumCounts['org:art-institute-of-chicago'] === 308
  && initial.stats.museumCounts['org:metropolitan-museum-of-art'] === 250,
  JSON.stringify(initial.stats.museumCounts));
check('default nodes 1000', initial.stats.defaultNodes === 1000, String(initial.stats.defaultNodes));
check('default relations 4344', initial.stats.defaultRelations === 4344, String(initial.stats.defaultRelations));
check('graph nodes 1000', initial.graph.nodeCount === 1000, String(initial.graph.nodeCount));
check('graph edges 4344', initial.graph.edgeCount === 4344, String(initial.graph.edgeCount));
check('component count 2', initial.graph.componentCount === 2, String(initial.graph.componentCount));
check('component sizes 692 + 308', JSON.stringify(initial.graph.componentSizes) === JSON.stringify([692, 308]), JSON.stringify(initial.graph.componentSizes));
check('no isolated nodes', initial.graph.isolatedCount === 0, String(initial.graph.isolatedCount));
check('no layout overlaps', initial.graph.overlapPairs === 0, String(initial.graph.overlapPairs));
check('all 1000 positions', initial.graph.positionsCount === 1000, String(initial.graph.positionsCount));
check('all 1000 degrees', initial.graph.degreesCount === 1000, String(initial.graph.degreesCount));
check('all 1000 sizes', initial.graph.sizesCount === 1000, String(initial.graph.sizesCount));
check('no hidden nodes by default', initial.cy.hiddenNodes === 0, String(initial.cy.hiddenNodes));
check('no hidden edges by default', initial.cy.hiddenEdges === 0, String(initial.cy.hiddenEdges));
check('all AIC nodes have placeholders', initial.cy.aicPlaceholders === 308, String(initial.cy.aicPlaceholders));
check('three museums represented', initial.cy.visibleNodeMuseums.length === 3, JSON.stringify(initial.cy.visibleNodeMuseums));
check('component legend shown', initial.graph.componentLegend);
check('not vertical stacking', initial.layout.width / initial.layout.height > 0.7 && initial.layout.width / initial.layout.height < 1.4, `${initial.layout.width}x${initial.layout.height}`);
check('nodes distributed', initial.layout.largestXBin < 120, String(initial.layout.largestXBin));
check('node sizes 17.35..28', Math.abs(initial.graph.sizeMin - 17.348469228349536) < 0.001 && Math.abs(initial.graph.sizeMax - 28) < 0.001, `${initial.graph.sizeMin}..${initial.graph.sizeMax}`);
check('top labels include all three museums', new Set(initial.cy.topLabels.map((label) => label.museum)).size === 3, JSON.stringify(initial.cy.topLabels));
check('initial labels 4', initial.cy.topLabels.length === 4, String(initial.cy.topLabels.length));

// Label tiers (all labels are limited to the current viewport and collision-checked).
await evaluate('void window.__ATLAS_CY__.zoom({ level: 0.7, renderedPosition: { x: window.__ATLAS_CY__.width() / 2, y: window.__ATLAS_CY__.height() / 2 } })');
await wait(400);
const mediumLabels = await evaluate("window.__ATLAS_CY__.nodes('.show-label').length");
const mediumLabelSet = await evaluate("window.__ATLAS_CY__.nodes('.show-label').map((node) => node.id())");
check('labels increase at medium zoom', mediumLabels > initial.cy.topLabels.length, String(mediumLabels));
await evaluate("void window.__ATLAS_CY__.zoom({ level: 1.7, renderedPosition: { x: window.__ATLAS_CY__.width() / 2, y: window.__ATLAS_CY__.height() / 2 } })");
await evaluate("void window.__ATLAS_CY__.center(window.__ATLAS_CY__.getElementById('object:cle-98823'))");
await wait(500);
const localLabels = await evaluate("window.__ATLAS_CY__.nodes('.show-label').length");
const localLabelSet = await evaluate("window.__ATLAS_CY__.nodes('.show-label').map((node) => node.id())");
check('labels change at local zoom', localLabels >= 8 && JSON.stringify(localLabelSet) !== JSON.stringify(mediumLabelSet), String(localLabels));

// Return to full overview and click a real node.
await evaluate('void window.__ATLAS_CY__.fit({ padding: 30 })');
await wait(450);
const rect = await canvasRect();
const nodePoint = await evaluate(`(() => {
  const cy = window.__ATLAS_CY__;
  const node = cy.getElementById('object:cle-98823');
  const p = node.renderedPosition();
  return { id: node.id(), x: p.x, y: p.y };
})()`);
await clickAt(rect.x + nodePoint.x, rect.y + nodePoint.y);
const selected = await evaluate(`(() => {
  const cy = window.__ATLAS_CY__;
  const selectedNodes = cy.nodes('.is-selected');
  return {
    ids: selectedNodes.map((node) => node.id()),
    selectedLabel: selectedNodes.every((node) => node.hasClass('show-label')),
    neighbours: cy.nodes('.is-neighbour').length,
    focusEdges: cy.edges('.is-focus').length,
    detailName: document.body.innerText.includes('Amitabha Triad'),
    detailRelations: document.body.innerText.includes('关联文物'),
  };
})()`);
check('real mouse click selects node', JSON.stringify(selected.ids) === JSON.stringify(['object:cle-98823']), JSON.stringify(selected.ids));
check('selected label is visible', selected.selectedLabel, String(selected.selectedLabel));
check('neighbours highlighted', selected.neighbours === 11, String(selected.neighbours));
check('incident edges focused', selected.focusEdges === 12, String(selected.focusEdges));
check('detail shows artifact name', selected.detailName, String(selected.detailName));
check('detail shows related artifacts', selected.detailRelations, String(selected.detailRelations));

await clickAt(rect.x + 30, rect.y + 30);
const blank = await evaluate("({selected: window.__ATLAS_CY__.nodes('.is-selected').length, empty: document.body.innerText.includes('选择一件文物')})");
check('blank click clears selection', blank.selected === 0 && blank.empty, JSON.stringify(blank));

// Wheel, pan, and fit.
const zoomBefore = await evaluate('window.__ATLAS_CY__.zoom()');
for (let index = 0; index < 5; index += 1) {
  await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: rect.x + rect.w / 2, y: rect.y + rect.h / 2, deltaY: -360, deltaX: 0 });
  await wait(100);
}
await wait(350);
const zoomAfter = await evaluate('window.__ATLAS_CY__.zoom()');
check('mouse wheel zooms', zoomAfter > zoomBefore, `${zoomBefore} -> ${zoomAfter}`);

await evaluate('void window.__ATLAS_CY__.fit({ padding: 30 })');
await wait(350);
const panStartX = rect.x + 30;
const panStartY = rect.y + 30;
const panBefore = await evaluate('window.__ATLAS_CY__.pan()');
await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: panStartX, y: panStartY, button: 'left', buttons: 1, clickCount: 1 });
for (const offset of [20, 40, 60, 80]) {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: panStartX + offset, y: panStartY + offset * 0.6, button: 'left', buttons: 1 });
  await wait(60);
}
await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: panStartX + 80, y: panStartY + 48, button: 'left', buttons: 0, clickCount: 1 });
await wait(450);
const panAfter = await evaluate('window.__ATLAS_CY__.pan()');
check('drag pan works', panAfter.x !== panBefore.x || panAfter.y !== panBefore.y, JSON.stringify({ before: panBefore, after: panAfter }));
const labelsAfterPan = await evaluate("window.__ATLAS_CY__.nodes('.show-label').length");
check('labels remain after pan', labelsAfterPan > 0, String(labelsAfterPan));
await clickSelector('button[aria-label="适配画布"]');
await wait(450);
const fitZoom = await evaluate('window.__ATLAS_CY__.zoom()');
check('fit button restores overview', fitZoom < 0.35, String(fitZoom));

// Search.
await setSearch('Amitabha');
check('search narrows the visible graph', await waitForVisibleNodes(2), String(await evaluate('window.__ATLAS_STATS__?.defaultNodes')));
await resetAll();
check('reset restores 1000 after search', await waitForVisibleNodes(1000));
check('search text clears on reset', (await evaluate("document.querySelector('input[type=search]').value")) === '');

// Museum filter.
await clickButtonByText('芝加哥艺术博物馆');
check('museum filter leaves 308 AIC nodes', await waitForVisibleNodes(308), String(await evaluate('window.__ATLAS_STATS__?.defaultNodes')));
await resetAll();
check('reset restores 1000 after museum filter', await waitForVisibleNodes(1000));

// Relation kind filter.
await clickButtonByText('同一器物类型');
check('relation kind filter removes 2619 SAME_OBJECT_TYPE edges', await waitForRelations(1725), String(await evaluate('window.__ATLAS_STATS__?.defaultRelations')));
await resetAll();
check('reset restores 4344 relations', await waitForRelations(4344));
check('reset clears relation chips', await evaluate('window.__ATLAS_STATS__?.defaultRelations === 4344'));

// Cache and deterministic layout.
await send('Page.reload', { ignoreCache: true });
await waitForGraph();
await wait(650);
const cached = await evaluate('({cached: window.__ATLAS_GRAPH__.cached, nodes: window.__ATLAS_GRAPH__.nodeCount, labels: window.__ATLAS_GRAPH__.showingLabels})');
check('reload uses cached layout', cached.cached === true, JSON.stringify(cached));
check('cached graph still has 1000 nodes', cached.nodes === 1000, String(cached.nodes));

await evaluate('localStorage.clear()');
await send('Page.reload', { ignoreCache: true });
await waitForGraph();
await wait(650);
const secondPositions = await evaluate('window.__ATLAS_CY__.nodes().map((node) => ({ id: node.id(), x: node.position().x, y: node.position().y }))');
const firstMap = new Map(initial.positions.map((p) => [p.id, p]));
let maxDrift = 0;
for (const position of secondPositions) {
  const first = firstMap.get(position.id);
  if (!first) { maxDrift = Infinity; break; }
  maxDrift = Math.max(maxDrift, Math.abs(first.x - position.x), Math.abs(first.y - position.y));
}
check('fresh layout is deterministic', maxDrift < 0.001, String(maxDrift));

check('no console errors', consoleErrors.length === 0, JSON.stringify(consoleErrors));
check('no page exceptions', pageErrors.length === 0, JSON.stringify(pageErrors));

const failed = checks.filter((item) => !item.pass);
console.log(JSON.stringify({
  url: APP_URL,
  checks,
  failed,
  initialGraph: initial.graph,
  initialLayout: initial.layout,
  topLabels: initial.cy.topLabels,
  mediumLabels,
  localLabels,
  selected,
  zoom: { before: zoomBefore, after: zoomAfter },
  pan: { before: panBefore, after: panAfter },
  fitZoom,
  cached,
  maxDrift,
  consoleErrors,
  pageErrors,
}, null, 2));

ws.close();
await fetch(`http://127.0.0.1:${CDP_PORT}/json/close/${target.id}`).catch(() => {});
if (failed.length) process.exitCode = 1;
