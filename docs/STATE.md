# State

> **This branch is kept, not developed.** It holds Carmine's own engine as it stood on 2026-12-28, when the project moved to the engine of Blood Browser. Everything here was finished and builds together. What was still under way is in branches of its own, each as it was left: `own-engine-css` (`@container`; doesn't compile yet), `own-engine-js` (forms, focus, `location`, storage and more for scripts; overlaps with the ranges and URLs that are here), `own-engine-layout` (columns), `own-engine-paint` (`background-clip: text`) and `own-engine-process` (scripts in pages; doesn't compile yet).

Status: active
Phase: 0

`Status` is `active`, `blocked` (only a person can unblock everything that is left) or `complete` (every phase has met its exit criteria). `tools/autopilot.sh` reads that line.

## First version

The goal ahead of all phases: a browser a person can open and use for reading. It cuts through phases 0 to 4 and doesn't replace their exit criteria.

- [ ] The window opens in the `classic` style, light and dark: tabs in the title bar, back, forward, reload, bookmark, address bar, menu, new tab page. `side` works too, and changing between them loses nothing. *Built and tested; a person hasn't tried it yet.*
- [ ] Tabs open, close, change and move. An address loads, and words search with DuckDuckGo. The usual macOS shortcuts work. *Built. A test goes through a first session with real pages; a person hasn't tried it yet.*
- [ ] Pages come over HTTPS with redirects, compression and cookies. A bad certificate is refused with a page that says why. *Works, also with servers that only speak TLS 1.2. The start of a connection to MDN failed twice on a busy machine and then worked 14 times in a row; the cause isn't known. Revoked certificates are accepted.*
- [x] Each page runs in a process that can't open files or sockets, which tests prove. Killing it leaves the window working.
- [ ] example.com, Hacker News, a long Wikipedia article, the DuckDuckGo results, a GitHub repository page, a BBC article and MDN are readable. *All seven load live and read well, with their fonts, pictures and icons.*
- [ ] Links, scrolling, text fields, buttons and forms work with mouse and keyboard. Text can be selected and copied. *Built in `page`; to be tried live, and to be moved to the models in `page/edit*.blood`.*
- [ ] Scripts run: the language, the DOM, events, timers and fetch, well enough for simple interactive pages and for sites that need a little script. *The language runs (`js`); nothing connects it to pages yet.*
- [ ] It is an app that opens from Finder. *`blood run app.bundle.main` builds it.*

## Next

1. `web`: the DOM for scripts, events, timers, fetch, and their place in `page`.
2. `paint`: masks and inline `<svg>`.
3. `page`: web fonts, shadow trees, addresses in style sheets relative to the sheet, and the models of `page/edit*.blood`.
4. Mouse, keys and text input in a live window.
5. More sites, one by one, with `build/shot`.

## Done

- `js`: ECMAScript 2025 with a garbage collector, modules, RegExp and typed arrays. Its interface for the DOM isn't described in a document yet.
- `net`, `profile`, `ipc`, `mac` and `page`: loading, cookies, cache, certificates, history and bookmarks, the locked-in page process, and the loop inside it. Joined with the window.
- `wpt`: runner for reference tests and for layout tests with expected geometry, in several processes.
- `dom` and `markup`: shadow trees, slots, the flat tree, declarative shadow roots, XML documents.
- `paint`: painting order, borders, gradients, shadows, images, SVG files, text, opacity, transforms, clips, scrolling without a new list, hit testing, caret and selection, and what differs between two lists.
- `css`: parsing, selectors, cascade, custom properties, `calc()`, colours, media queries, masks, restyling of what changed (`Styler.restyle`), and `Query` for scripts. 5,000 elements against 5,000 rules in about 3 ms (`blood bench -k bench_ css/speed_tests.blood`).
- `layout`: blocks, floats, lines, flexbox, grid, tables, positioned boxes, replaced elements and form controls, scroll sizes, and a dump of the fragments.
- `text`: font files (TrueType, OpenType, WOFF, WOFF2, variable, colour), matching, shaping, line breaking, bidi, glyph pictures.
- `shell`, `look` and `app`: the window in both styles, light, dark and private, with drawn test pages. `Pages.Drawn`, `Loader.Drawn` and `Store.Memory` in `app/main.blood` wait for layers over the real packages. `blood run app.bundle.main` builds `build/Carmine.app`.

- `markup` and `base`: HTML parsing, URLs and encodings, fed in pieces and stopping at scripts. Measured with `blood run --release html5lib.main -- THIRD_PARTY tests/expected`.

- `spikes/frame`: page-sized frames reach the window fast enough (`docs/DECISIONS.md`, 2).
- `spikes/fetch`: HTTPS to large sites works with Blood's TLS (`docs/DECISIONS.md`, 3).

## Conformance

| Suite | Revision | Passed / run | Date |
|---|---|---|---|
| html5lib tokenizer | c5495c5 | 7,043 / 7,050 | 2026-12-27 |
| WPT tree construction, scripts on and off | 66e15b9a | 3,890 / 3,898 | 2026-12-27 |
| WPT tree construction, `scripted_*` | 66e15b9a | 0 / 6 | 2026-12-27 |
| WPT URL data | 66e15b9a | 3,851 / 4,051 | 2026-12-27 |
| WPT `css/` tests that need no scripts, of the folders in the checkout | 66e15b9a | 9,876 / 13,865 | 2026-12-28 |
| WPT `css/` tests with `testharness.js`, files | 66e15b9a | 63 / 2,708 | 2026-12-28 |
| test262 without `intl402` and `staging`, both modes | 3bdf15a6 | 81,293 / 94,307 | 2026-12-27 |
| Unicode LineBreakTest | 18.0.0 | 19,346 / 19,346 | 2026-12-27 |
| Unicode BidiCharacterTest | 18.0.0 | 91,707 / 91,707 | 2026-12-27 |
| WPT and html5lib encodings | 66e15b9a, c5495c5 | 493 / 499 | 2026-12-27 |

The suites are in `third_party/`, which isn't in Git: `html5lib-tests` c5495c5 (tokenizer; its tree construction tests moved to WPT, `html/syntax/parsing/resources`), `test262` 3bdf15a6, `wpt` 66e15b9a (a sparse checkout: `css`, `dom`, `html/syntax`, `html/dom`, `url`, `encoding`, `interfaces`). A Blood program that fetches them at these revisions is still to be written.

## Blocked or refused

Nothing yet.

## Notes for the next session

- `docs/SITES.md` has 102 public addresses with how they look, and the causes ranked by pages hit. 71 answered with their page: 45 good, 18 usable, 8 broken, all eight for want of scripts.

- Not guarded yet: a page from the internet can ask for local and private addresses. That has to be closed before scripts can fetch.

- `blood build --release wpt.main -o build/wpt && build/wpt css` runs 13,865 CSS tests in about 11 s and compares with the lists in `tests/expected/wpt`; `--update` writes them. 4,285 more need scripts and 436 are left out for other reasons, both counted apart. The runner draws glyphs without the thickening of macOS, which had failed 590 tests for no fault of the engine. Weakest: grid 35% (62% without the draft `grid-lanes`), position 37%, overflow 38%, text 47%. `docs/CSS-GAPS.md` groups the failures by cause. 108 passes compare pages of a single colour.
- `blood build --release test262.main -o build/test262 && build/test262` takes about 40 s. 9,256 of the 13,014 failures are `Temporal`, 796 `Atomics`.
- `build/shot PICTURE.png URL...` (`app.shot.main`) opens live addresses in the whole browser without a screen. It needs the GPU and the network, so it runs outside Claude Code's sandbox.

- `css`: keep one `Styler` per document, and make a new one when sheets or the window change. Load each entry of `Sheet.imports` and give it to `Sheet.attach(n, child)`; fonts to fetch are in `Sheet.fonts`. Pass `quirks` to `parse_sheet`. `Media.scripts` is false while scripts don't run, or `<noscript>` stays hidden. Set `focus_visible: false` for mouse focus outside text fields.
- Missing in `css`: running transitions and animations, `@container`, `@scope`, shadow scopes, font metrics for `ex` and `ch`, `conic-gradient`, `clip-path`, `::first-line` and `::first-letter`, and state that the user typed or ticked for `:checked` and `:placeholder-shown`.

- `text`: give each page the `at_start` files of `text.system_fonts()`. After layout, `Fonts.take_wanted()` names files it misses: fetch them, `add_all`, lay out again. The browser process looks each path up in `system_fonts()` and never trusts the page. Pass the emoji font through `slim_emoji(file, 48)`: the original has 192 MB.
- Missing in `text`: reordering for Indic scripts, breaks inside Thai, Lao, Khmer and Burmese, COLR version 1, `font-stretch` and `font-feature-settings`. Light text on dark is thinner than on macOS.

- The operations of `Pages`, `Loader` and `Store` are called on the window's thread and must not wait. `app/services.blood` says what each has to do. `Loader` keeps the cookies of private windows apart and forgets them.
- Open in the window: dragging a tab in `classic` probably moves the window too, until `mac` can set `movable`; mouse and keyboard haven't been tried in a real window; the page reflows only at the end of a resize; the system's menus stay in English.

- `markup.Parser`: `feed`, then `step` until `Input`. At `Script { node }`: `begin_script`, run it (`write` is `document.write`), `end_script`. At `Restart { encoding }`, begin again with a new document and that charset. Without a charset in the header it waits for 1024 bytes or `finish`.
- Trees can be 1024 levels deep. `dom` never uses a node's slot again, so pages that set `innerHTML` often keep growing.
- Missing in `markup`: declarative shadow DOM, `<selectedcontent>`, quirks for `srcdoc`, and hosts that IDNA's joiner and direction rules forbid.

- `std.buf.slice(b, start, end)` takes the end, not a length.
- `ui.Window.open` with `ui.SurfaceMode.Headless {}` draws without showing a window, and `screenshot` writes a PNG. It needs the GPU, so run it outside the sandbox.
