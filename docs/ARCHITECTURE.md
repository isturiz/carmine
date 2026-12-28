# Architecture

## Processes

```
browser process                         page process, one per site
  window, tabs, address bar (ui)          engine: html css layout text paint js web
  broker: decides what a page may do      caps: []
  network, cookies, cache, profile        locked in with sandbox_init before the first byte
        |                                        |
        +---------- ipc: framed messages --------+
        +---------- pixels: shared memory -------+
```

- A page process can't open a file or a socket, or start a program. It asks the browser process, which checks the request against the page's origin and answers.
- The browser process trusts nothing in a message. It decodes with limits and takes the origin from its own records, never from the page.
- A crash, a hang or too much memory ends one page. The window shows that and offers to reload.
- Pages of different sites never share a process.

## Two workspaces

The project is moving to the engine of Blood Browser (`docs/DECISIONS.md`, 9). `engine/` is a Blood workspace of its own for the page process: the submodule `engine/blood-browser`, our patches in `engine/patches`, and what joins the engine to the browser. The root is the workspace of the browser process. Only `engine/ipc` and `engine/mac` belong to both. Until the page process of `engine/` shows pages in the window, the packages of our own engine below stay in the root and the program still uses them.

## Packages

| Package | Holds | Capabilities |
|---|---|---|
| `base` | URL, encodings, interned strings, arenas | none |
| `dom` | node arena, tree operations, ranges | none |
| `markup` | HTML: encodings, tokenizer, tree builder, serializer. Not `html`, which is a package of Blood's own | none |
| `css` | tokenizer, parser, selectors, cascade, computed values | none |
| `text` | font files, shaping, line breaking, bidi, glyph raster | none |
| `layout` | boxes and fragments: block, inline, flex, grid, table, positioned | none |
| `paint` | display list, stacking, raster to tiles, hit testing | none |
| `js` | parser, bytecode, interpreter, garbage collector, built-ins | none |
| `web` | DOM bindings, events, event loop, fetch, storage, workers | none |
| `page` | the page process: glues the engine to `ipc` | what `ipc` over a pipe needs |
| `ipc` | message types, codec, limits | none |
| `net` | HTTP, TLS, cache, cookies, HSTS, CORS and CSP decisions | clock, files, network, random, scheduler |
| `profile` | history, bookmarks, settings, sessions in `bsqlite` | clock, files |
| `shell` | what the browser's own interface knows and can do: windows, tabs, panels, commands, key map | none |
| `look` | styles, and the components that draw `shell` with `ui` | none |
| `mac` | `extern service` for sandbox, spawn, shared memory, system fonts | declares `ffi`; no C sources |
| `app` | the browser process and its window, the command line | all of the above |
| `wpt`, `test262` | runners for the public suites | clock, files, process |

Dependencies point one way: `app` → `page` → `web` → (`js`, `paint`) → `layout` → (`css`, `text`) → `dom` → `base`. `js` doesn't know the DOM; `web` binds the two. On the other side, `app` → `look` → `shell`, and `shell` knows neither `ui` nor any style.

## Interface styles

The interface can be exchanged as a whole: another arrangement, not only other colours. Three layers keep that cheap.

1. **`shell` is the behaviour.** It holds the state and takes a `Command` (`NewTab`, `CloseTab`, `Navigate`, `TogglePanel`, ...). Shortcuts, menus, buttons and automation all send commands. It never mentions a position, a colour or a widget.
2. **A `Style` is data.** It has two parts:
   - `Tokens`: colours for light and dark, radii, spacing, type sizes, icon set, motion.
   - `Arrangement`: tabs on top or at the side, the order of the toolbar's items, where the address bar sits, which side panels go on, which bars show, and the blocks of the new tab page.
3. **Components read only those two.** A tab, a toolbar button or a menu has no colour or size of its own. What data can't express becomes a new variant of a component, chosen by `Arrangement`, not a branch on a style's name.

`ui.kit` has two fixed palettes, so the components are ours, built from `ui.View` and `ui.Style`. Styles are Blood constants at first; a file format for them can come later, because they are already plain data.

**What a style can't change:** the site shown in the address bar, connection and certificate warnings, permission prompts, and the sign that an agent is at work. Their components are fixed and always present, and a test checks that every style keeps their text readable (WCAG contrast 4.5 or more).

Two styles exist from the first window on, so that the boundary is tested and not just intended:

- `classic`, the default. It is arranged like Brave: tabs in the title bar beside the window buttons; below them back, forward, reload, bookmark, a wide address bar with the protection button at its end, then side panel, downloads and menu; an optional bookmarks bar; a new tab page with a picture, clock, favourite sites and what was blocked.
- `side`: tabs at the left, one below the other, and a compact toolbar.

`docs/design/classic.md` describes the default in measurements, from the pictures in `docs/design/reference/` when there are any. The likeness is in the arrangement: Brave's name, logo, icons, pictures and code stay out. So do Rewards, Wallet, Leo, News and VPN.

## Principles

- **Headless is the same engine.** `carmine render URL -o out.png`, `dump-dom`, `dump-layout` and the runners use the page process the window uses.
- **Incremental from the start.** Every stage takes the dirty set of the one before: style, layout, paint and raster never have to start over for a small change.
- **Deterministic on request.** Clock, random numbers and network come in as services, so a test can fix all three.
- **The window never waits for a page.** Scrolling, typing in the address bar and closing a tab work while a page hangs.
