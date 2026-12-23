const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const { root, load, fixture, mockApiHub, tick } = require('./helpers.cjs');
function pure() { const context = vm.createContext({ URL }); load(context, ['src/shared/dark-sites.js']); return context.KCF; }
test('site rules are exact HTTP(S) origins, reject paths/credentials/wildcards and preserve an intentionally empty list', () => {
  const ns = pure();
  assert.equal(ns.siteOrigin(' EXAMPLE.com '), 'https://example.com');
  assert.equal(ns.siteOrigin('http://localhost/'), 'http://localhost');
  for (const invalid of ['', 'https://*.example.com', 'https://example.com/path', 'https://u:p@example.com',
    'javascript:alert(1)', 'file:///tmp', 'https://example.com:8080', 'https://example.com/?secret=x']) {
    assert.throws(() => ns.siteOrigin(invalid), undefined, invalid);
  }
  assert.equal(ns.cleanSites(undefined).length, 0, 'no site may be themed before the user adds it');
  assert.equal(ns.cleanSites([]).length, 0);
  assert.equal(ns.cleanSites(null).length, 0);
  const cleaned = ns.cleanSites([{ origin: 'https://EXAMPLE.com/', enabled: true }, { origin: 'https://example.com', enabled: false }, { origin: '*', enabled: true }]);
  assert.equal(cleaned.length, 1); assert.equal(cleaned[0].enabled, false);
});
test('theme is reversible, exact-origin only and reinjection never adds duplicate styles or subscriptions', async t => {
  const f = fixture(); f.dom.reconfigure({ url: 'https://example.com/work' });
  const hub = mockApiHub({ kcfDarkSites: [{ origin: 'https://example.com', enabled: true }] });
  f.window.chrome = hub.api;
  t.after(() => f.window.close());
  load(f.dom.getInternalVMContext(), ['src/shared/dark-sites.js', 'src/dark/content.js']); await tick();
  assert.equal(f.document.querySelectorAll('#kcf-dark-theme').length, 1);
  assert.match(f.document.querySelector('style').textContent, /invert/);
  load(f.dom.getInternalVMContext(), ['src/shared/dark-sites.js', 'src/dark/content.js']); await tick();
  assert.equal(f.document.querySelectorAll('#kcf-dark-theme').length, 1);
  assert.equal(hub.listeners.size, 1);
  await hub.api.storage.local.set({ kcfDarkSites: [{ origin: 'https://example.com', enabled: false }] });
  assert.equal(f.document.querySelectorAll('#kcf-dark-theme').length, 0);
  await hub.api.storage.local.set({ kcfDarkSites: [{ origin: 'https://sub.example.com', enabled: true }] });
  assert.equal(f.document.querySelectorAll('#kcf-dark-theme').length, 0);
  await hub.api.storage.local.set({ kcfDarkSites: [{ origin: 'https://example.com', enabled: true }] });
  assert.equal(f.document.querySelectorAll('#kcf-dark-theme').length, 1);
  await hub.api.storage.local.set({ kcfDarkSites: [] });
  assert.equal(f.document.querySelectorAll('#kcf-dark-theme').length, 0);
});
test('a newer disable wins over slow initial loading', async t => {
  const f = fixture(); f.dom.reconfigure({ url: 'https://example.com/' });
  const hub = mockApiHub({ kcfDarkSites: [{ origin: 'https://example.com', enabled: true }] }); f.window.chrome = hub.api;
  t.after(() => f.window.close());
  load(f.dom.getInternalVMContext(), ['src/shared/dark-sites.js', 'src/dark/content.js']); await tick();
  assert.equal(f.document.querySelectorAll('#kcf-dark-theme').length, 1);
  let resolveRead;
  hub.api.storage.local.get = () => new Promise(resolve => { resolveRead = resolve; });
  const pending = f.window.KCF.darkController.refresh();
  await hub.api.storage.local.set({ kcfDarkSites: [] });
  resolveRead({ kcfDarkSites: [{ origin: f.window.location.origin, enabled: true }] });
  await pending;
  assert.equal(f.document.querySelectorAll('#kcf-dark-theme').length, 0);
});
test('popup requests only the submitted origin, respects denial, saves toggles/removal and reports sync failures', async t => {
  const f = fixture(fs.readFileSync(path.join(root, 'src/popup/popup.html'), 'utf8'));
  const hub = mockApiHub({ kcfDarkSites: [] });
  const requests = [];
  let granted = false;
  hub.api.permissions = { async request(value) { requests.push(value); return granted; } };
  hub.api.runtime.sendMessage = async () => ({ ok: true });
  f.window.chrome = hub.api;
  t.after(() => { f.window.dispatchEvent(new f.window.Event('pagehide')); f.window.close(); });
  load(f.dom.getInternalVMContext(), ['src/shared/dark-sites.js', 'src/shared/strings.js', 'src/popup/popup.js']); await tick();
  const $ = id => f.document.getElementById(id);
  const submit = async value => { $('site').value = value; $('site-form').dispatchEvent(new f.window.Event('submit', { cancelable: true })); await tick(); };
  await submit('https://example.com/path'); assert.equal(requests.length, 0);
  await submit('example.com');
  assert.deepEqual(Array.from(requests[0].origins), ['https://example.com/*']);
  assert.equal(hub.snapshot().kcfDarkSites.length, 0);
  assert.match($('feedback').textContent, /not granted/);
  granted = true; await submit('example.com');
  assert.equal(hub.snapshot().kcfDarkSites[0].enabled, true);
  await submit('https://example.com/'); assert.equal(requests.length, 2, 'duplicates must not request again');
  const toggle = $('sites').querySelector('input'); toggle.checked = false;
  toggle.dispatchEvent(new f.window.Event('change')); await tick();
  assert.equal(hub.snapshot().kcfDarkSites[0].enabled, false);
  assert.equal(requests.length, 2, 'disabling needs no permission request');
  hub.api.runtime.sendMessage = async () => ({ ok: false });
  $('sites').querySelector('button').click(); await tick();
  assert.equal(hub.snapshot().kcfDarkSites.length, 0);
  assert.match($('feedback').textContent, /Could not apply/);
});
test('background registers and injects only enabled permitted origins and unregisters removed sites', async () => {
  const hub = mockApiHub({ kcfDarkSites: [
    { origin: 'https://allowed.example', enabled: true },
    { origin: 'https://denied.example', enabled: true },
    { origin: 'https://disabled.example', enabled: false }
  ] });
  const event = () => ({ listeners: [], addListener(fn) { this.listeners.push(fn); } });
  let registered = []; const injected = [], queried = [];
  hub.api.runtime.onInstalled = event(); hub.api.runtime.onStartup = event();
  hub.api.permissions = { contains: async ({ origins }) => !origins[0].includes('denied'), onAdded: event(), onRemoved: event() };
  hub.api.tabs.query = async value => { queried.push(value.url); return [{ id: 7 }]; };
  hub.api.scripting = {
    getRegisteredContentScripts: async () => registered,
    registerContentScripts: async list => { registered.push(...list); },
    unregisterContentScripts: async ({ ids }) => { registered = registered.filter(item => !ids.includes(item.id)); },
    executeScript: async value => { injected.push(value); }
  };
  const context = vm.createContext({ URL, chrome: hub.api });
  context.importScripts = () => load(context, ['src/shared/dark-sites.js']);
  load(context, ['src/dark/background.js']);
  async function sync() {
    return new Promise(resolve => {
      for (const listener of hub.messageListeners) listener({ type: 'kcf:dark-sync' }, {}, resolve);
    });
  }
  assert.equal((await sync()).ok, true);
  assert.equal(registered.length, 1);
  assert.equal(registered[0].matches[0], 'https://allowed.example/*');
  assert.ok(queried.every(url => url === 'https://allowed.example/*'));
  assert.ok(injected.length > 0);
  assert.equal(injected[0].target.tabId, 7);
  await hub.api.storage.local.set({ kcfDarkSites: [] });
  await sync(); assert.equal(registered.length, 0);
  hub.api.scripting.getRegisteredContentScripts = async () => { throw Error('failed'); };
  assert.equal((await sync()).ok, false);
});
