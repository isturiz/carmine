# State

Status: active
Phase: 1

`Status` is `active`, `blocked` (only a person can unblock everything that is left) or `complete` (every phase has met its exit criteria). `tools/autopilot.sh` reads that line.

## First version

The goal ahead of all phases: a browser a person can open and use for reading. It is phase 1 of `docs/PLAN.md`.

- [ ] The window opens in the `classic` style, light and dark: tabs in the title bar, back, forward, reload, bookmark, address bar, menu, new tab page. `side` works too, and changing between them loses nothing. *Built and tested; a person hasn't tried it yet.*
- [ ] Tabs open, close, change and move. An address loads, and words search with DuckDuckGo. The usual macOS shortcuts work. *Built. A test goes through a first session with real pages; a person hasn't tried it yet.*
- [ ] Pages come over HTTPS with redirects, compression and cookies. A bad certificate is refused with a page that says why. *Works, also with servers that only speak TLS 1.2. The start of a connection to MDN failed twice on a busy machine and then worked 14 times in a row; the cause isn't known. Revoked certificates are accepted.*
- [x] Each page runs in a process that can't open files or sockets, which tests prove. Killing it leaves the window working.
- [ ] example.com, Hacker News, a long Wikipedia article, the DuckDuckGo results, a GitHub repository page, a BBC article and MDN are readable. *All seven load live and read well, with their fonts, pictures and icons.*
- [ ] Links, scrolling, text fields, buttons and forms work with mouse and keyboard. Text can be selected and copied. *Tests go through it with real page processes. A person hasn't tried it yet.*
- [x] Scripts run: the language, the DOM, events, timers and fetch, well enough for interactive pages. *With Blood Browser's engine. Google Maps, OpenStreetMap, Discourse, Mastodon and GitHub work.*
- [ ] It is an app that opens from Finder. *`blood run app.bundle.main` builds it.*

## Next

1. A person tries YouTube in the window. `build/shot` can't: YouTube takes it for a bot, which it is (`docs/SITES.md`).
2. Films: plain files in `src` (a table reader for `moov`, and requests for ranges), then AV1 where the chip has it, then WebM with VP9 and Opus. `docs/DECISIONS.md`, 11.
3. Frames, each site in a process of its own (`docs/PLAN.md`, 2). Until then they stay empty, and Cloudflare's check for people, which ten of the sites in `docs/SITES.md` use, can't run.
4. `localStorage` lasts as long as the page process. The engine hands it over in `SaveCache`; `engine/process/ask.blood` drops that.
5. Text that an input method is still working on (an accent before its letter) isn't shown in a page until it is complete.
6. Scrolling at 120 pictures a second. It is at 80 to 90 on most sites, and `docs/SITES.md` says what is in the way.
7. The workflow `engine` has never run on GitHub. Its first run needs to be looked at.

## Done

- `engine/page`, `engine/process`: the page process around Blood Browser's engine, with its threads and its lock. It draws only what is new in a page (`screen.blood`), and lays the caret over it (`caret.blood`), which the engine doesn't draw. `engine/probe` tries to get out of it, for `app/pages_tests.blood`.
- `engine/film`, `play`, `app/stage.blood`: films and sound through Media Source Extensions, decoded in a locked process of their own.
- `net`, `profile`: loading, cookies, cache, certificates, history and bookmarks.
- `shell`, `look` and `app`: the window in both styles, light, dark and private; downloads; the questions of scripts; menus.
- `tools/vendor`: fetches the engine and moves it to a new version. The workflow `engine` does that daily and opens a pull request.
- `spikes/frame`, `spikes/fetch`: measurements behind `docs/DECISIONS.md`, 2 and 3.

## Conformance

The engine's numbers are Blood Browser's own (`engine/blood-browser/docs/CONFORMANCE.md`). What we run of it are its unit tests with our patches and our version of Blood: `(cd engine && blood test)`.

## Blocked or refused

Nothing yet.

## Notes for the next session

- After a clone: `blood run vendor.main`. Without it `engine/` has no engine.
- `blood pkg lock` writes to `/tmp`, which Claude Code's sandbox forbids. When a package that is already in one of the two lock files goes into the other, its entry can be copied. One that is only used by other packages has no `ref`.
- The tests that start page processes, or the one that plays, need a run outside the sandbox: `blood test app mac net`. They build `engine/probe` first. After a change of the engine that takes longer than some of them wait, so build it before: `(cd engine && blood build probe.main -o ../build/probe)`.
- `build/shot` needs `build/carmine-play` for films: `blood build --release play.main -o build/carmine-play`. Its `--after MS` lets a page go on after the script of `--eval`.
- The decoders and the sound of the Mac are out of reach in Claude Code's sandbox (error -12911). `app/stage_tests.blood` tests them through the process that plays.
- `build/shot --log --eval SCRIPT PICTURE.png URL` shows the console of a page, what didn't load, and what a script in it gives. `CARMINE_FONT_INDEX` names a file that saves it from looking into the fonts each time.
- To tell a fault of ours from one of the engine, compare with Blood Browser's own program at the same version. It needs Blood 0.0.21 and builds from a checkout of its own: `BLOOD_TOOLCHAIN=0.0.21 blood build --release app.main`.
- A page that isn't painted again after a change: `State.marks_now` in `engine/page/screen.blood` decides whether all of it has to be, and `State.renew` which parts. The engine works off what it has marked as changed before we look, so its counts have to show it.
- A part of a page that is painted wrongly: compare `State.kept` with a `paint.repaint` from an empty `Kept` after each picture. That was done for 2,000 pictures of 60 sites, and none differed.
- `build/shot --scroll STEPS` measures how smoothly a page moves. To see where the time goes, build with `--symbols` and use `sample` on the `carmine-page` that is a child of it.
- Until 28 December the scripts of every page stopped ten seconds after it was loaded: the engine keeps the time limit of `goto_timed`. `State.turn` lifts it. Sites that were looked at before that may work better now.
- The engine always has to get some time in `State.sleeps_until`. A moment in the past starves it.
- Faults of the engine that sites show, not reported yet: dailymotion.com stays empty. `engine/README.md` says which of our patches should go to them.
- `mac.System` has to stay `shareable`: the threads of the page process use it.
- The operations of `Pages`, `Loader` and `Store` are called on the window's thread and must not wait. `app/services.blood` says what each has to do.
- Revoked certificates are accepted.
- `ui.Window.open` with `ui.SurfaceMode.Headless {}` draws without showing a window, and `screenshot` writes a PNG. It needs the GPU, so run it outside the sandbox.
