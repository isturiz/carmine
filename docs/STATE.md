# State

Status: active
Phase: 0

`Status` is `active`, `blocked` (only a person can unblock everything that is left) or `complete` (every phase has met its exit criteria). `tools/autopilot.sh` reads that line.

## Next

1. Turn the layout in `docs/ARCHITECTURE.md` into empty packages with their `caps`, and make the gate pass.
2. `mac`: spawn a process, shared memory, `sandbox_init`, each with a test.
3. `ipc`: framed codec with limits, and property tests for it.
4. Page process that draws an animation; the window shows it.
5. Tests that the page process can't read a file, open a socket or start a program.
6. Crash and hang handling in the window.
7. Headless command line that writes a PNG.
8. Program that fetches the pinned suites; runners for html5lib-tests, WPT and test262 with `tests/expected/`.

## Done

- `spikes/frame`: page-sized frames reach the window fast enough (`docs/DECISIONS.md`, 2).
- `spikes/fetch`: HTTPS to large sites works with Blood's TLS (`docs/DECISIONS.md`, 3).

## Conformance

| Suite | Revision | Passed / run | Date |
|---|---|---|---|

## Blocked or refused

Nothing yet.

## Notes for the next session

- `std.buf.slice(b, start, end)` takes the end, not a length.
- `ui.Window.open` with `ui.SurfaceMode.Headless {}` draws without showing a window, and `screenshot` writes a PNG. It needs the GPU, so run it outside the sandbox.
