# Architecture

## Processes

```
browser process                         page process, one per site
  window, tabs, address bar (ui)          Blood Browser's engine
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

## Two workspaces, two programs

The browser process and the page process share nothing but `ipc`, so they are two programs, and each has a Blood workspace of its own.

- The root builds the browser: `app.main`.
- `engine/` builds the page process, `process.main`, which lies beside the browser as `carmine-page`. It holds the submodule `engine/blood-browser`, whose engine it is, our patches for it in `engine/patches`, and what joins the engine to the browser.

Only `engine/ipc` and `engine/mac` belong to both, and have to compile with the version of Blood that each side has. `docs/DECISIONS.md`, 9, says why.

## Inside a page process

The engine asks for its network over two channels (`net.Handle`) and sometimes waits there in the middle of a script: for a cookie, a font, or the answer to `confirm()`. So the engine has the main thread for itself, and three others keep its connections (`engine/process/held.blood`):

- `hear` reads messages. What the engine waits for goes into its channel, everything else to the main thread, with an event that wakes it.
- `ask` takes what the engine wants from the network and the disk, and asks the browser process for it.
- `quote` takes what the engine says when a script opens a dialog.

They start before the process locks itself in. After that it may read, write, wait, take memory and end, and nothing else (`engine/process/profile.blood`).

The browser process decides what a page gets. It fetches for the address on its own record and never for one that the page names, hands out only fonts from its own list, and believes an index of the fonts only from a process that never had a page.

## Packages

| Package | Holds | Capabilities |
|---|---|---|
| `app` | the browser process and its window, the command line | all of those below |
| `shell` | what the browser's own interface knows and can do: windows, tabs, panels, commands, key map | none |
| `look` | styles, and the components that draw `shell` with `ui` | none |
| `net` | HTTP, TLS, cache, cookies, HSTS, CORS | clock, files, network, random, scheduler |
| `profile` | history, bookmarks, settings, sessions in `bsqlite` | clock, files |
| `engine/ipc` | message types, codec, limits | none |
| `engine/mac` | `extern service` for sandbox, spawn, shared memory, windows, menus | declares `ffi`; no C sources |
| `engine/page` | what the browser says as calls of the engine, and what the engine draws and wants as messages | none |
| `engine/process` | the page process: its threads, and how it locks itself in | clock, random and threads, before it locks itself in |
| `engine/probe` | a page process that tries to get out, for tests | the same |
| `engine/blood-browser` | HTML, CSS, layout, painting, JavaScript, the web's interfaces | none, except `netio` and `app`, which aren't built |

`app` → `look` → `shell`, and `shell` knows neither `ui` nor any style. `process` → `page` → the engine.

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

- **Headless is the same browser.** `build/shot` is the whole browser without a screen, with the page process that the window uses.
- **Deterministic on request.** Clock, random numbers and network come in as services, so a test can fix all three.
- **The window never waits for a page.** Scrolling, typing in the address bar and closing a tab work while a page hangs.
