importScripts('../shared/dark-sites.js');
(() => {
  'use strict';
  const api = globalThis.browser || globalThis.chrome;
  const store = KCF.createDarkStore(api);
  let queue = Promise.resolve();
  async function sync() {
    const allowed = [];
    for (const site of await store.load()) {
      if (site.enabled && await api.permissions.contains({ origins: [`${site.origin}/*`] })) allowed.push(site);
    }
    const registered = (await api.scripting.getRegisteredContentScripts()).filter(item => item.id.startsWith('kcf-dark-'));
    const desired = allowed.map(site => ({ id: `kcf-dark-${encodeURIComponent(site.origin)}`,
      matches: [`${site.origin}/*`], js: ['src/shared/dark-sites.js', 'src/dark/content.js'],
      runAt: 'document_start', persistAcrossSessions: true }));
    const stale = registered.filter(item => !desired.some(next => next.id === item.id)).map(item => item.id);
    if (stale.length) await api.scripting.unregisterContentScripts({ ids: stale });
    const additions = desired.filter(item => !registered.some(old => old.id === item.id));
    if (additions.length) await api.scripting.registerContentScripts(additions);
    for (const site of allowed) {
      for (const tab of await api.tabs.query({ url: `${site.origin}/*` })) {
        if (tab.id === undefined) continue;
        try { await api.scripting.executeScript({ target: { tabId: tab.id },
          files: ['src/shared/dark-sites.js', 'src/dark/content.js'] }); }
        catch { /* A closing/navigating tab will use the registration on its next load. */ }
      }
    }
  }
  function schedule() {
    const result = queue.then(sync);
    queue = result.catch(() => {});
    return result;
  }
  function wake() { void schedule(); }
  api.runtime.onInstalled.addListener(wake);
  api.runtime.onStartup.addListener(wake);
  api.permissions.onAdded.addListener(wake);
  api.permissions.onRemoved.addListener(() => {
    // Revoked sites are also disabled in settings so surviving content scripts restore them.
    queue = queue.then(async () => {
      const sites = await store.load();
      let changed = false;
      for (const site of sites) {
        if (site.enabled && !await api.permissions.contains({ origins: [`${site.origin}/*`] })) {
          site.enabled = false; changed = true;
        }
      }
      if (changed) await store.save(sites);
    }).catch(() => {});
    wake();
  });
  store.subscribe(wake);
  api.runtime.onMessage.addListener((message, sender, respond) => {
    if (message?.type !== 'kcf:dark-sync') return;
    schedule().then(() => respond({ ok: true }), () => respond({ ok: false }));
    return true;
  });
  wake();
})();
