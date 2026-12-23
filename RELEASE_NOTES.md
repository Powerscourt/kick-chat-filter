# 0.1.0 preview — 2026-10-27

Implemented local-only keyword/phrase filtering, Turkish Unicode normalization, default substring/optional whole-word matching, reversible row hiding, live settings propagation, current-mounted-row counts and a Turkish keyboard-accessible popup. Added guarded selectors established through live reconnaissance, sanitized fixtures, automated matching/storage/DOM/popup/load tests, icons, installation and privacy documentation.

Installed Chrome tests verified ordinary matching rows, restores, username isolation and cross-tab propagation with Mo'Kick 3.3.1 enabled. A live action-menu difference was corrected. The verified reply wrapper excludes the quoted body; inline mention text is included. Special non-message dividers remain visible.

**Not a completed v1 release.** Remaining gates include the exact real `Is John streaming today?` acceptance message, controlled incoming/mode tests, full browser restart, extended scroll/peak-rate/layout checks, isolated network tracing and Firefox. Theater/full-screen, dashboard/pop-out, paused/history and other extension combinations are unverified. Image emote names are intentionally not filtered. Unknown markup fails open. Virtualizer spacing and flicker can vary; zero exposure is not guaranteed. See `docs/VALIDATION.md`.

## Interface language update

English is now the default interface language, as requested after the original implementation plan. The popup offers English and Türkçe; the preference is stored locally and restored on reopening. All popup labels, feedback, status text and accessible labels switch together. Keyword normalization remains unchanged. Validation: 22 automated tests passed, none skipped; package checks passed.

## 0.1.1 — 2026-11-07

Added a CSS-only dark theme for user-chosen sites. Live installed rendering still needs a page refresh after extension reload.

## 0.2.0 — configurable dark-mode sites

Added an English/Turkish Settings section for adding exact HTTP/HTTPS domains, toggling each theme and removing entries. New sites require a user-initiated Chrome host-permission grant. Added the scripting permission and a small background worker for persistent registrations and already-open tabs. Sites use a generic inversion theme with documented visual limitations. The own-message exception remains excluded.

28 automated tests passed, none skipped; package checks passed. Actual browser permission dialogs and arbitrary-site rendering remain unverified for this update. Reload the extension and refresh existing target tabs after upgrading.

## 0.3.0 — 2026-12-23

Fixed filtering after Kick renamed the chat message wrapper class from `group` to `group/message`, which had silently stopped all filtering. Both names are now accepted and the new markup has a regression test. The fix was checked against live Kick chat and in the installed extension.

Redesigned the popup with a compact graphite and brass theme, keyword chips and switch toggles. The logo and toolbar icons match, and the README screenshots are updated. The dark mode website list now starts empty, and no site access is requested at install time.

29 automated tests passed, none skipped; package checks passed. Reload the extension and refresh open Kick tabs after upgrading.
