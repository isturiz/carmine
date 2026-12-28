# Plan

Phases run in order, with one exception: `js` depends on no other package, so the tasks of phase 3 may run beside phases 1 and 2 as a second stream once phase 0 is done. A phase ends when every exit criterion is shown by a command whose output is in `docs/STATE.md`, and the `reviewer` agent has found nothing that blocks it. Break a phase into tasks in `docs/STATE.md` when it starts, not before.

Numbers for the public suites always name the suite's pinned revision and count every test in the named folders, failures and timeouts included. For scale: Blood Browser reports 71% of WPT harness files, 67% of WPT reference tests and 99.4% of test262 variants.

## 0. Foundations

The parts that are hard to add later.

- Page process: spawned, locked in, restarted after a crash. Framed `ipc` with limits.
- Pixels from the page process to the window through shared memory.
- Headless command line that writes a PNG.
- Runners for html5lib-tests, WPT (reference tests and `testharness.js`) and test262, with `tests/expected/`.
- Suites fetched into `third_party/` at pinned revisions by a Blood program.

**Exit:** a window shows an animation drawn by a locked-in page process at 60 frames a second or more. Tests prove that this process can't read a file, open a socket or start a program. Killing it leaves the window working.

## 1. Read the static web

URL, encodings, HTML parsing, the cascade, block and inline layout, tables, text with system fonts, images, links, scrolling, forms. HTTP with redirects, compression, cookies and cache.

The window, with `shell`, `look` and both styles (see "Interface styles" in `docs/ARCHITECTURE.md`): tabs, address bar, back, forward, reload, menus, shortcuts, light and dark. Buttons of features that don't exist yet are left out, not drawn dead.

**Exit:** html5lib-tests 99% or more. WPT `url/` 95% or more. Certificate tests with local certificates: expired, wrong host, self-signed, unknown issuer and wrong usage are all refused. The recorded pages of example.com, Hacker News and a long Wikipedia article look right in screenshots you have looked at. An hour of fuzzing each parser finds no trap. The style changes while the browser runs and no tab, scroll position or typed text is lost. One test sends every command through both styles, and another finds no colour or size literal in a component.

## 2. Modern CSS

Flexbox, grid, positioned and sticky boxes, floats, multi-column, custom properties, `calc()`, media and container queries, nesting, layers, gradients, shadows, transforms, filters, transitions, animations, web fonts (WOFF2), SVG, bidi and complex scripts.

**Exit:** WPT `css/` reference tests 65% or more, with flexbox and grid at 85% or more each.

## 3. JavaScript

Parser, bytecode, interpreter with inline caches and hidden classes, generational garbage collector, modules, async, generators, proxies, typed arrays, RegExp, Intl, WebAssembly.

**Exit:** test262 97% or more. No crash or hang in the whole suite. A benchmark set in `bench/js` with its first numbers recorded.

## 4. Web platform

Event loop, DOM and CSSOM bindings generated from Web IDL, events, timers, fetch, XHR, streams, URL, observers, custom elements, shadow DOM, history, workers, storage, IndexedDB, canvas 2D, WebSocket, WebCrypto.

**Exit:** WPT harness files in `dom/`, `html/`, `fetch/`, `xhr/` and `custom-elements/` 70% or more together. Sample apps in React, Vue and Svelte work: rendering, input, routing.

## 5. Security and network

Same-origin policy, CORS, CSP, mixed content, `SameSite` and partitioned cookies, iframe sandbox, permissions, HSTS, HTTP/2, TLS 1.2, revocation, downloads. A written threat model, and fuzzing that runs over every boundary.

**Exit:** WPT `content-security-policy/`, `cors/`, `mixed-content/` and `cookies/` 80% or more together. Each threat in `docs/THREATS.md` names the test that covers it. Eight hours of fuzzing find nothing new.

## 6. A browser to use every day

Bookmarks, history, session restore, find in page, zoom, private windows, downloads, printing and PDF, context menus, all usual macOS shortcuts and menus, settings with a choice of style, ad and tracker blocking with a panel for each site, side panel, bookmarks bar, the complete new tab page, developer tools (elements, console, network), accessibility with VoiceOver, input methods, audio and video. User-facing text in Spanish and English.

**Exit:** the checklist in `docs/DAILY-USE.md`, written at the start of the phase, is done with a screenshot or test for each line. Thirty recorded sites of different kinds work for reading, searching and forms.

## 7. Fast

Incremental style and layout, tiled raster on several threads, scrolling apart from the page's work, preconnect and preload, memory limits, sleeping tabs.

**Exit:** scrolling the long Wikipedia article never misses a 120 Hz frame over ten seconds. Median load of the recorded sites, memory with ten tabs and Speedometer are measured against Chrome for Testing on the same Mac and published in `docs/BENCHMARKS.md`, whatever they say.

## 8. Agents and automation

WebDriver BiDi, enough for Playwright and Puppeteer, and an MCP server that works in a tab the user has shared, with their permission for that tab and that site.

**Exit:** the chosen parts of the Playwright suite pass at 90% or more. Tests prove that an agent can't reach a tab, a cookie or a password it wasn't given.

## After that

Raise the numbers: take the largest group of failing WPT tests that real sites depend on, fix it, repeat.
