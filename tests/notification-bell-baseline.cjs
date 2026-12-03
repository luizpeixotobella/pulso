// Component-level polling test with mocked React hooks and browser APIs; not a browser E2E test.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

async function test(file) {
  const source = fs.readFileSync(file, 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const state = [], calls = [], timers = {}, responses = [];
  let hook = 0, permission = 'granted', throws = false;
  const react = {
    useState(initial) { const i = hook++; state[i] = initial; return [state[i], value => { state[i] = typeof value === 'function' ? value(state[i]) : value; }]; },
    useRef(initial) { hook++; return { current: initial }; },
    useCallback(fn) { hook++; return fn; },
    useEffect(fn) { hook++; fn(); },
  };
  function Notification(title, options) { if (throws) throw new Error('not supported'); calls.push({ title, ...options }); }
  Object.defineProperty(Notification, 'permission', { get: () => permission });
  const win = { Notification, setTimeout(fn) { timers.initial = fn; return 1; }, setInterval(fn) { timers.poll = fn; return 2; }, clearTimeout() {}, clearInterval() {} };
  const context = { exports: {}, window: win, Notification, fetch: async () => { assert.ok(responses.length, 'unexpected request'); return responses.shift(); }, require(name) {
    if (name === 'react') return react;
    if (name === 'next/link') return { __esModule: true, default: () => null };
    if (name === 'react/jsx-runtime') return { jsx: () => null, jsxs: () => null };
    throw Error(`unexpected import: ${name}`);
  }};
  vm.runInNewContext(code, context, { filename: file });
  context.exports.default();
  const item = id => ({ id, title: id, body: 'body', read_at: null });
  const prefs = enabled => ({ in_app_enabled: true, browser_enabled: enabled, email_enabled: false, email_frequency: 'off' });
  async function poll(items, enabled = true, ok = true, initial = false) {
    responses.push({ ok, json: async () => ({ notifications: items.map(item), preferences: prefs(enabled) }) });
    (initial ? timers.initial : timers.poll)();
    await new Promise(resolve => setImmediate(resolve));
  }
  await poll(['old'], true, true, true);
  assert.equal(calls.length, 0, 'old initial unread item alerted');
  assert.equal(state[1][0].id, 'old', 'old item missing in-app');
  await poll(['new', 'old']);
  assert.deepEqual(calls.map(x => x.title), ['new']);
  await poll(['new', 'old']);
  assert.equal(calls.length, 1, 'duplicate alert');
  await poll(['disabled', 'new', 'old'], false);
  permission = 'denied';
  await poll(['denied', 'disabled', 'new', 'old']);
  assert.equal(calls.length, 1, 'alert without opt-in or permission');
  permission = 'granted'; throws = true;
  await poll(['unsupported', 'denied']);
  assert.equal(state[1][0].id, 'unsupported', 'in-app display lost when Notification throws');
  await poll([], true, false);
  assert.equal(state[1][0].id, 'unsupported', 'failed request cleared in-app state');
  console.log(`PASS ${file}: initial baseline, new item, dedupe, opt-in, permission, unsupported Notification, failed HTTP`);
}
(async () => { for (const file of process.argv.slice(2)) await test(file); if (process.argv.length < 3) throw Error('provide component path(s)'); })().catch(error => { console.error(error); process.exitCode = 1; });
