# Plan

Phases run in order. A phase ends when every exit criterion is shown by a command whose output is in `docs/STATE.md`, and the `reviewer` agent has found nothing that blocks it. Break a phase into tasks in `docs/STATE.md` when it starts, not before.

The engine is Blood Browser's (`docs/DECISIONS.md`, 9). What it can do and how much of the public suites it passes is written in its own `docs/CONFORMANCE.md`: 99.4% of test262, 71% of the harness files and 67% of the reference tests of web-platform-tests, as of version 0.1.12. We don't repeat those numbers as ours and don't build what is theirs. A fault of the engine that a real site shows is reported to them, with a small page that has it.

## 1. A browser to read with

The first version in `docs/STATE.md`: the window in both styles, tabs, addresses and search, pages with their scripts, forms, find, downloads, cookies, history and bookmarks.

**Exit:** the tests of a person's session pass with real page processes. Tests prove that a page process can't read a file, open a socket or start a program, and that killing it leaves the window working. The sites in `docs/SITES.md` have been looked at with the current version, and each one that isn't good has its cause next to it. A person has used it for a day.

## 2. What pages still miss

Frames, each site in a process of its own. Text that an input method is still working on. Local storage that outlives the page. Service workers and WebSockets through the browser process. Permissions. Sound and film: what `MediaSource` plays works (`docs/DECISIONS.md`, 11); files, WebM and AV1 are missing.

**Exit:** a page in a frame can't reach the one around it unless both are of one origin, which a test proves from inside a page process that breaks the rules. Signing in and staying signed in works on a test site of ours. Thirty recorded sites of different kinds work for reading, searching and forms.

## 3. Security and network

Same-origin policy, CORS, mixed content, `SameSite` and partitioned cookies, HSTS, revocation of certificates, downloads. A written threat model, and fuzzing that runs over every boundary: `ipc`, `net`, `profile`.

**Exit:** each threat in `docs/THREATS.md` names the test that covers it. Eight hours of fuzzing find nothing new.

## 4. A browser to use every day

Printing and PDF, context menus, all usual macOS shortcuts and menus, settings with a choice of style, ad and tracker blocking with a panel for each site, side panel, bookmarks bar, the complete new tab page, developer tools (elements, console, network), accessibility with VoiceOver. User-facing text in Spanish and English.

**Exit:** the checklist in `docs/DAILY-USE.md`, written at the start of the phase, is done with a screenshot or test for each line.

## 5. Fast

Painting only what has changed (done for scrolling and animations; not yet for changes of the document), scrolling apart from the page's work, preconnect and preload, memory limits, sleeping tabs.

**Exit:** scrolling the long Wikipedia article never misses a 120 Hz frame over ten seconds. Median load of the recorded sites, memory with ten tabs and Speedometer are measured against Chrome for Testing on the same Mac and published in `docs/BENCHMARKS.md`, whatever they say.

## 6. Agents and automation

An MCP server that works in a tab the user has shared, with their permission for that tab and that site.

**Exit:** tests prove that an agent can't reach a tab, a cookie or a password it wasn't given.
