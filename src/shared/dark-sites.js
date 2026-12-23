(() => {
  'use strict';
  const ns = globalThis.KCF = globalThis.KCF || {};
  const DARK_KEY = 'kcfDarkSites';
  function siteOrigin(input) {
    if (typeof input !== 'string' || !input.trim()) throw Error('invalidSite');
    const raw = input.trim();
    const url = new URL(raw.includes('://') ? raw : `https://${raw}`);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.port
      || url.hostname.includes('*') || url.pathname !== '/' || url.search || url.hash) throw Error('invalidSite');
    return url.origin;
  }
  function cleanSites(value) {
    if (!Array.isArray(value)) return [];
    const result = new Map();
    for (const site of value) {
      try { const origin = siteOrigin(site.origin); result.set(origin, { origin, enabled: site.enabled === true }); } catch {}
    }
    return Array.from(result.values());
  }
  function createDarkStore(api) {
    return {
      async load() { return cleanSites((await api.storage.local.get(DARK_KEY))[DARK_KEY]); },
      async save(sites) { await api.storage.local.set({ [DARK_KEY]: cleanSites(sites) }); },
      subscribe(callback) {
        const listener = (changes, area) => {
          if (area === 'local' && Object.hasOwn(changes, DARK_KEY)) callback(cleanSites(changes[DARK_KEY].newValue));
        };
        api.storage.onChanged.addListener(listener);
        return () => api.storage.onChanged.removeListener(listener);
      }
    };
  }
  Object.assign(ns, { DARK_KEY, siteOrigin, cleanSites, createDarkStore });
})();
