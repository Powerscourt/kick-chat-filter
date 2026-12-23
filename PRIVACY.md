# Privacy

Kick Chat Filter works entirely inside the browser. It reads rendered Kick message bodies solely to compare them with your blocked terms. It hides matching rows for you; it does not delete, report or moderate anything on Kick's servers.

The extension sends no messages, chat content, settings, identifiers or telemetry anywhere. It contains no analytics, remote executable code, network API, Kick API client, websocket interception, cookie access, authentication handling. A service worker manages the optional dark-mode site list. Kick itself and other installed extensions can still make their own network requests independently.

Required API permissions are `storage` and `scripting`. Kick content scripts run in an isolated world on `https://kick.com/*` and `https://www.kick.com/*`. No broad tabs or activeTab permission. HTTP/HTTPS host permissions are optional and requested individually for user-added dark-mode sites. Popup-to-tab status messages contain only state and counts, never chat bodies or logs. The tab id is used transiently to ask the active tab for status; URLs and browsing history are not collected.

Enabled status, terms, matching mode, interface language and schema version are saved in `storage.local`. This is browser-local storage, not encrypted secret storage; do not treat blocked words as secrets. Chat text and usernames are not saved. Counters and transient row references live only in the page context. Removing a term updates local storage; removing the extension removes its saved settings through the browser's extension lifecycle.

Fixtures contain synthetic identities/messages only. Development tests require an optional npm dependency; it is not needed or executed by the installed extension. No accounts, cloud sync or external services are used by this extension.

Dark-mode sites are saved in a separate `kcfDarkSites` local-storage key containing only each origin and enabled flag. The list starts empty. The background worker checks granted permissions, registers packaged content scripts for enabled origins and queries matching open tab IDs to apply themes. It does not read, save or transmit page text, credentials, tab URLs or browsing history. The theme content script reads its current origin to enforce the exact-site rule and adds/removes an extension-owned stylesheet. The general theme is local CSS; there are no outbound requests. Previously granted host permissions remain in Chrome until revoked there, even after a list entry is removed.
