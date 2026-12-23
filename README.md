# Kick Chat Filter — 0.3.0 preview

**English** | [Türkçe](README.tr.md)

A small Manifest V3 extension that hides Kick chat rows when their **message bodies** contain a blocked word or phrase. Runs locally, with an English-default popup and a saved Turkish option and no runtime dependencies, accounts, telemetry or network requests. A small background worker manages optional dark-mode sites.

**Release status:** live DOM selectors and basic installed Chrome filtering have been verified on 2026-10-27. This is a preview, not a completed v1 acceptance release. Exact live `Is John streaming today?`, browser-restart persistence, extended scroll/traffic/layout coverage and Firefox still need verification. See [validation](docs/VALIDATION.md) and [selector evidence](docs/PHASE_A.md).

## Screenshots

The popup lets you manage blocked words and phrases, toggle filtering, and switch between English and Turkish. Settings include the matching mode, dark mode websites and the current tab's hidden-message count. Shown with sample data.

| Main popup | Settings |
| --- | --- |
| <img src="ui1.png" alt="Main popup with filtering toggle, blocked phrase entry and keyword chips" width="360"> | <img src="ui2.png" alt="Settings with matching mode, dark mode websites, chat status and hidden-message count" width="360"> |

## Install in Chrome / Chromium

1. Open `chrome://extensions` and enable Developer mode.
2. Click **Load unpacked** and choose this `kick-chat-filter` directory (the one containing `manifest.json`). No build or npm install is needed to use it.
3. Refresh already-open Kick tabs. New Kick tabs load the extension automatically.
4. Open **Kick Chat Filter** from the toolbar. Enter a term and press Enter or **Add**. Use **Remove** to remove a term and **Filtering enabled** to enable/disable filtering. Use the compact **EN / TR** toggle at the top right for Turkish; the choice is saved locally.

After editing source, reload the extension on `chrome://extensions`, then refresh Kick tabs. Removing the extension removes its settings; refresh Kick afterward to clear any marker styles left in an existing document.

## Behavior

- Default: substring matching. `john` matches `John is here` and `johnson`. Optional **Whole words only** excludes the latter.
- Multiple rules use OR. Empty terms are rejected; outer spaces are trimmed and equivalent terms deduplicated. Inner spaces are preserved exactly.
- Unicode NFC plus `toLocaleLowerCase('tr')`, followed by NFC. `İ/i` and `I/ı` are respective pairs. Accents are preserved. This is a deliberately Turkish policy: uppercase English `KICK` folds to `kıck`, so it does not match lowercase `kick`. Store the intended Turkish spelling rather than expecting English case folding.
- Whole-word/phrase mode requires both external neighbors to be absent or outside Unicode letters, combining marks, numbers and underscore. Punctuation, apostrophes, emoji and URL separators are boundaries. `john's` matches `john`; `_john` does not. Phrases keep their exact internal whitespace.
- Reads only the verified body span. Sender identity, timestamps, badges, reply quotes, pinned controls and menu labels never form matching input. Inline mention text within a body counts as part of that body.
- Rendered image emotes and SVGs are skipped, replacing each with a separator; their alt/name text is not a keyword. Unicode emoji remain matchable. `jo[emote]hn` does not become `john`.
- Hides the complete individual row with an extension-owned CSS marker. Never deletes Kick nodes, moderates users or changes the server's chat. Disabling/removing rules restores rows still in the DOM.
- Counter: **currently hidden mounted DOM rows in this tab**, not a lifetime/session total. Repeat scans do not inflate it. Virtualized removal lowers it; navigation/root replacement reconciles it. Offscreen history not mounted by Kick is not counted.
- Settings use `storage.local`, update all applicable tabs through `storage.onChanged`, and remain saved across page reloads. Schema 1 is canonical; version 0/unversioned `blockedTerms` is normalized on read and saved as schema 1 at the next edit. Unsupported future versions disable filtering rather than guessing. Concurrent edits from separate popup windows use last-write-wins browser storage semantics.

## Development and tests

Use a supported Node.js release, preferably Node 22 LTS or newer, and npm:

```sh
npm ci --ignore-scripts
npm test
npm run check
npm run test:performance
```

`node:test` is the test runner; jsdom is a **development-only** DOM fixture dependency. No bundler or build step. Chrome 96+ is required for dynamic site registrations. `package-lock.json` pins dependencies. `npm run check` checks source syntax, referenced package files, permissions and obvious network/HTML-execution APIs.

Source order is declared directly in the manifest. Pure matching/settings helpers populate an isolated `KCF` namespace; the adapter contains all Kick selectors. The controller performs an initial root-only scan, deduplicates changed rows per animation frame and observes child/text changes and selected structural attributes. A 750ms root/path lookup handles late mount, same-root navigation and replacements without a permanent document observer. Disconnection clears pending work and restores owned markers. Background-tab queues discard detached rows even when animation frames are suspended.

## Troubleshooting / limitations

A waiting status can mean closed/unmounted chat or unsupported markup. A selector warning means unrecognized rows were left visible. Refresh after installing/reloading. New chat roots can take up to roughly 750ms plus browser scheduling to attach; streaming rows normally process at the next animation frame. Brief exposure is possible, especially on busy/background tabs; no universal flicker guarantee is made.

Only the ordinary channel chat and the specific reply form inspected in Phase A are targeted. Special event/system layouts fail open. Dashboard, pop-out, theater/full-screen, paused/scroll-up history and other enhanced layouts require additional manual coverage. Mo'Kick 3.3.1 was enabled during Chrome checks; this is a limited coexistence result, not a guarantee for every Mo'Kick setting. Firefox has not been tested or packaged separately.

See [privacy](PRIVACY.md), [release notes](RELEASE_NOTES.md) and the supplied [implementation plan](KICK_CHAT_FILTER_PLAN.md).

The interface language does not change the documented Turkish keyword normalization policy. Existing settings without a language preference default to English.

The home view contains only the filtering toggle, keyword entry and blocked phrases. Use the gear button to the right of EN / TR to open Settings for matching mode, chat status and privacy information. Press Escape or the gear again to return home.

## Dark mode websites (0.2.0)

Open Settings with the gear next to EN / TR. Under **Dark mode websites**, enter a domain such as `example.com` (defaults to HTTPS) or `http://example.com`, then click Add and grant Chrome's site-specific permission. Use each row's switch to enable/disable the theme or Remove to stop applying it. The list is stored locally; it is separate from Kick keyword settings and the Filtering enabled switch.

Each entry covers all pages on that exact scheme and host; it excludes subdomains unless separately added. Paths, queries, credentials, wildcards and custom ports are rejected rather than silently expanding the entry. `http://example.com` and `https://example.com` are separate entries. Chrome-internal, extension and file pages are unsupported. Chrome may describe host permission more broadly than the stored scheme; theme matching remains exact-origin.

The list starts empty and removals are persistent. Sites use a generic light-page inversion with counter-filtered media. Already dark sites may become lighter; images/background images, charts, embedded frames and fixed-position layouts can look different. Disable the entry if unsuitable. No remote styling library is loaded.

A service worker registers bundled theme scripts only for enabled sites with granted host access, and applies them to already-open matching tabs. Storage changes remove the extension's own style when disabled/removed. Permission revocation disables affected entries. Closed/navigating tabs and browser-restricted pages may need a refresh. Removing/disabling a site stops the theme but does not revoke a previously granted Chrome permission; that can be managed in Chrome's extension site-access controls.

Manifest `optional_host_permissions` declares HTTP/HTTPS as eligible origins; this is **not** blanket access. New origins are requested individually on Add or enabling a row. No host permission is required at install time. The new `scripting` permission supports packaged theme registration/application. No broad `tabs`, `activeTab`, cookie, credential, network or remote-code permissions are added.

Validation: `npm test` passed 29 tests, with 0 failures/skips, including origin validation, permission denial, toggles/removal, theme restoration, duplicate injection prevention, initialization races and permitted-site-only background registration. `npm run check` passed. This update's Chrome permission-dialog flow and generic rendering across arbitrary live websites have not been manually verified; earlier live Kick validation remains documented separately.
