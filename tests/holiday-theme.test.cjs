const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const sourceFile = path.join(__dirname, '..', 'holidays-2026.js');

function launchTheme(timestamp, hasPortal = true, search = '') {
  const nodes = new Map();
  const attributes = new Map();
  const classes = new Set();
  const timers = [];
  const handlers = new Map();
  let observerCallback;

  function makeNode(name) {
    return {
      name, children: [], attributes: {}, innerHTML: '',
      appendChild(child) { this.children.push(child); if (child.attributes['data-holiday-decor']) nodes.set(child.attributes['data-holiday-decor'], child); },
      setAttribute(key, value) { this.attributes[key] = value; },
      remove() { nodes.delete(this.attributes['data-holiday-decor']); },
      querySelector(selector) { return nodes.get(selector.match(/data-holiday-decor="([^"]+)"/)?.[1]); }
    };
  }
  const masthead = makeNode('masthead');
  const stage = makeNode('search-stage');
  const quickMain = makeNode('quick-main');
  const directory = makeNode('directory');
  const body = makeNode('body');
  const document = {
    readyState: 'complete', hidden: false, body,
    documentElement: { classList: {
      add: n => classes.add(n),
      remove: (...names) => names.forEach(n => classes.delete(n)),
      contains: n => classes.has(n),
      toggle: (n, force) => force ? classes.add(n) : classes.delete(n)
    } },
    querySelector: selector => hasPortal && ({ '.masthead': masthead, '.search-stage': stage, '.quick-main': quickMain, '.directory': directory, '#app': body })[selector],
    querySelectorAll: () => [...nodes.values()],
    createElement: makeNode,
    addEventListener: (name, cb) => handlers.set(name, cb)
  };
  const window = {
    innerWidth: 1200,
    location: { search },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    addEventListener: (name, cb) => handlers.set(name, cb)
  };
  class MutationObserver {
    constructor(cb) { observerCallback = cb; }
    observe() {}
    disconnect() {}
  }
  const FakeDate = class extends Date { static now() { return timestamp; } };
  const context = {
    document, window, MutationObserver, Date: FakeDate,
    setTimeout: (cb, delay) => { timers.push({ cb, delay }); return timers.length; },
    clearTimeout() {},
    console
  };
  vm.runInNewContext(fs.readFileSync(sourceFile, 'utf8'), context, { filename: sourceFile });
  return { nodes, classes, timers, handlers, triggerObserver: () => observerCallback?.(), masthead, stage, quickMain, directory };
}

test('holiday decor waits until November 30 in Toronto', () => {
  const page = launchTheme(Date.parse('2026-11-29T23:59:59-05:00'));
  assert.equal(page.classes.has('cardi-holiday'), false);
  assert.equal(page.nodes.size, 0);
  assert.ok(page.timers.some(t => t.delay > 0 && t.delay <= 1000));
});

test('holiday decor is active on November 30 without any preview parameter', () => {
  const page = launchTheme(Date.parse('2026-11-30T09:00:00-05:00'));
  assert.equal(page.classes.has('cardi-holiday'), true);
  assert.ok(page.nodes.has('scene'));
  assert.ok(page.nodes.has('lights'));
});

test('November skin ends before the holiday theme activates', () => {
  const novemberSource = fs.readFileSync(path.join(__dirname, '..', 'november-2026.js'), 'utf8');
  const deadline = novemberSource.match(/var END = Date\.parse\('([^']+)'\)/)?.[1];
  assert.equal(Date.parse(deadline), Date.parse('2026-11-30T00:00:00-05:00'));
  assert.match(novemberSource, /'2026-11-30T00:00:00-05:00'\s*\]\s*\.map/);
  const november30 = launchTheme(Date.parse('2026-11-30T09:00:00-05:00'));
  assert.equal(november30.classes.has('cardi-holiday'), true);
});

test('holiday preview displays decorations before November 30 with the preview URL', () => {
  const page = launchTheme(Date.parse('2026-11-28T12:00:00-05:00'), true, '?theme=noel');
  assert.equal(page.classes.has('cardi-holiday'), true);
  assert.ok(page.nodes.has('scene'));
  assert.ok(page.nodes.has('lights'));
});

test('holiday decor adds illuminated tree, snowman and garland during the season', () => {
  const page = launchTheme(Date.parse('2026-12-24T12:00:00-05:00'));
  assert.equal(page.classes.has('cardi-holiday'), true);
  assert.ok(page.nodes.has('scene'));
  assert.ok(page.nodes.has('lights'));
  assert.ok(page.nodes.has('snow'));
  assert.match(page.nodes.get('scene').innerHTML, /holiday-tree-light/);
  assert.match(page.nodes.get('scene').innerHTML, /holiday-snowman/);
  assert.ok(page.timers.some(t => t.delay > 0));
});

test('holiday scene includes a red cardinal on a snowy branch', () => {
  const page = launchTheme(Date.parse('2026-12-24T12:00:00-05:00'));
  const illustration = page.nodes.get('scene').innerHTML;
  assert.match(illustration, /class="holiday-cardinal"/);
  assert.match(illustration, /class="holiday-cardinal-branch"/);
  assert.match(illustration, /class="holiday-gift-spark"/);
});

test('seasonal pine boughs and edge snow appear once, and are decorative only', () => {
  const page = launchTheme(Date.parse('2026-12-24T12:00:00-05:00'));
  for (const name of ['sprig','sprig-secondary','edge-snow']) {
    assert.ok(page.nodes.has(name), `${name} missing`);
    assert.equal(page.nodes.get(name).attributes['aria-hidden'], 'true');
  }
  assert.match(page.nodes.get('sprig').innerHTML, /holiday-pine-needle/);
  assert.equal((page.nodes.get('edge-snow').innerHTML.match(/holiday-edge-snowflake/g) || []).length, 8);
  const originalCount = page.nodes.size;
  page.handlers.get('pageshow')();
  assert.equal(page.nodes.size, originalCount);
});

test('holiday decor expires on January 7 and remains absent thereafter', () => {
  const page = launchTheme(Date.parse('2027-01-07T00:00:00-05:00'));
  assert.equal(page.classes.has('cardi-holiday'), false);
  assert.equal(page.nodes.size, 0);
});

test('holiday decorations never appear in forced reduced motion as falling snow', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'holidays-2026.css'), 'utf8');
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /\.holiday-snowflake\s*\{[^}]*animation:\s*none/s);
  assert.match(css, /\.holiday-edge-snowflake\s*\{[^}]*animation:\s*none/s);
});

test('new layers do not intercept clicks and the gifts have a hover response', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'holidays-2026.css'), 'utf8');
  assert.match(css, /\.holiday-sprig[\s\S]*?pointer-events:\s*none/);
  assert.match(css, /\.holiday-edge-snow[\s\S]*?pointer-events:\s*none/);
  assert.match(css, /\.masthead:hover\s+\.holiday-gifts/);
  assert.match(css, /\.quick-links\s+a:hover::after/);
});
