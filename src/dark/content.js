(() => {
  'use strict';
  const ns = globalThis.KCF;
  if (ns.darkController) { ns.darkController.refresh(); return; }
  const api = globalThis.browser || globalThis.chrome;
  const store = ns.createDarkStore(api);
  const style = document.createElement('style');
  style.id = 'kcf-dark-theme';
  style.textContent = "html { background: #fff !important; filter: invert(0.9) hue-rotate(180deg) !important; }\nbody { background-color: #fff !important; }\nimg, video, canvas, iframe, svg image { filter: invert(1) hue-rotate(180deg) !important; }\n";
  let revision = 0;
  function apply(sites) {
    if (sites.some(site => site.origin === location.origin && site.enabled)) {
      (document.head || document.documentElement).appendChild(style);
    } else style.remove();
  }
  async function refresh() {
    const started = revision;
    try { const sites = await store.load(); if (started === revision) apply(sites); }
    catch { if (started === revision) style.remove(); }
  }
  store.subscribe(sites => { revision++; apply(sites); });
  ns.darkController = { refresh };
  void refresh();
})();
