# Decisions

Newest last. Each entry: what, why, what would change it. Add an entry for a choice that would cost more than a day to undo.

## 1. Our own engine, not Blood Browser or blood-web (2026-12-27)

*Replaced by 9.*

The project's aim is a browser of its own, not a window around another engine. That costs far more work. It isn't a fork, and it takes ideas, not code, from other projects.

## 2. The window uses Blood's `ui` package (2026-12-27)

Measured with `spikes/frame` on an M5 Pro: a full 2880x1800 frame takes 1.9 ms to upload to an external texture and 1.1 ms to draw and present, with a worst frame of 8.6 to 10.3 ms over 240 frames. The upload leaves about 5 ms of a 120 Hz frame for everything else, and `Window.bind_external` takes an `IOSurface`, which would avoid the copy. `ui` contains C and Objective-C of its own; ours stays Blood.

## 3. Network through Blood's `http` and `tls` for now (2026-12-27)

Measured with `spikes/fetch`: nine of nine large sites answered over TLS 1.3. `pkg/tls` has no TLS 1.2, no revocation checks and no audit. `badssl.com` speaks only TLS 1.2, so its failures there say nothing about certificate checks: those need tests of their own with local certificates. TLS sits behind the service `net.Tls`, so that a layer over the system's Network framework can replace it.

## 4. macOS sandbox for page processes, tested outside Claude Code's (2026-12-27)

`sandbox_init` returns "Operation not permitted" in a process that is already sandboxed. Tests of page isolation need a run outside the sandbox that Claude Code puts around its commands. They must fail loudly when they can't run, not pass.

## 5. Pages are painted on the CPU first (2026-12-27)

`paint` rasterizes tiles in the page process, which then needs no GPU access: less for a hostile page to attack, the same pixels on every machine, and tests that run in Claude Code's sandbox, where the GPU is out of reach. The window composites the tiles on the GPU. Phase 7 may revisit this with measurements.

## 6. Interchangeable interface styles, arranged like Brave by default (2026-12-27)

The user wants a first version that looks much like Brave, on a base where other interfaces can be chosen later. Colour themes alone wouldn't allow that, since tabs at the side are another arrangement. So behaviour, style data and components are apart from the start, and a second style, `side`, proves that they are. `ui` already gives the window a transparent title bar with the native window buttons, which tabs in the title bar need, and `SurfaceMode.Standard { tabbed: true }` passes Cmd+W to the app.

Blood has no `dyn`, which also speaks for styles as data and variants as enums.

## 7. TLS 1.2 as a client, in a package of our own (2026-12-27)

Counted with `openssl s_client`: 14 of the first 100 names in the Tranco list that answer TLS refuse version 1.3, and 15 of 70 sites in Spanish, a sample chosen by hand. Universities, banks and public services are among them, so leaving 1.2 out would close them to the people this browser is for. Only its safe part is built: ECDHE with an authenticated cipher and the extended master secret, no renegotiation, and protection against a downgrade.

Certificates that are expired, not yet valid, for another host, self-signed, from an unknown issuer, for another use, issued by a leaf, badly signed or from an untrusted root are refused. Three of these were tested through the function that the handshake calls and not in a live handshake. **Revoked certificates are accepted**, because nothing checks revocation yet.

## 8. What a person typed and ticked lives in `dom` (2026-12-28)

HTML 4.10.18.1 keeps the value and checkedness of a control apart from its attributes, which are only the default. Styles, layout, typing, sending a form and scripts all need the same answer, so the state belongs to the document and not to one of them: `dom/controls.blood`.

## 9. The engine is Blood Browser's, as a submodule (2026-12-28)

Replaces 1, which had understood the user wrongly: they never wanted an engine of our own, only no copy of a finished browser. Blood Browser is headless, so the window, the tabs, the profile and the network stay ours. Its engine is written in Blood, is under the MIT licence, declares no capabilities, and is far ahead of ours: it reports 99.4% of test262 where ours had 86%. Our own engine is kept in the branch `own-engine`.

**A submodule and not a package of Blood.** The compiler refuses a fetched package that declares names outside of its own namespace, and theirs, `engine`, declares `web` and `js`.

**A workspace of its own, `engine/`, for the page process.** Page and browser are already two processes that only share `ipc`, so they can be two programs. Then each side can have its own version of Blood, and `css`, `net` and other names can exist on both. `ipc` and `mac` are in both workspaces and have to compile with both versions.

**Patches for the time between two versions of Blood.** Blood breaks things between versions and Blood Browser moves later than we do: today it has 0.0.21, and 0.0.25 refuses to take a pin below 0.0.24. Differences like that will come again, and `engine/patches/` is their place. With today's patch 2,530 of the 2,531 tests in `engine/` pass inside Claude Code's sandbox; the last one looks at another process, which the sandbox forbids.

**New versions come as pull requests.** The workflow `engine` looks daily, builds and tests, and proposes. Nothing is merged by itself, because it is code of others that nobody has audited.

What would change it: Blood Browser stops, changes its licence, or takes a direction that a window can't follow. Then the last good version is a fork away.

## 10. Carmine names older browsers when it introduces itself (2026-12-28)

`ipc.USER_AGENT` is what servers and scripts hear: the names that Chrome sends, with `Carmine/0.1` at the end. It was `Carmine/0.1` alone before, which claimed nobody else's engine. Forums made with Discourse take a name that they don't know for a crawler and send a page without scripts or styles, and they aren't the only ones. Every browser has solved it this way since the first ones. Ours still says who it is, and servers and scripts hear the same.

What would change it: sites that ask for features and not for names.

## 11. Films are decoded by the system, in a process of their own (2026-12-28)

YouTube and most other video sites play only through Media Source Extensions: a script fetches pieces of a film and hands them over. Blood Browser has none of that and leaves it out on purpose, so all of it is ours: a patch for the interfaces, `engine/film` for what they mean, and `play` for the decoding.

**The system's decoders and not our own.** The chip decodes H.264 in hardware, and there is no decoder in Blood. Measured on an M5 Pro with a film of 1920x1080 at 60 pictures a second, shown at 2200x1238 pixels: every picture shown, none dropped, and 48% of one core for the browser, the page and the player together.

**Not in the page process.** It would have to reach the services of the system, which its lock forbids for good reasons. **Not in the browser process** either, because the bytes come from a page. So there is a third kind of process. Its lock was found by taking out rules until it broke (`spikes/lock`): four services, the memory for pictures, and the read-only part of the system are all it needs.

**Pictures are painted by the page.** Laying the film below the page's picture on the GPU would save two copies of each picture and would keep it moving while scripts are busy. It needs a hole in the page's picture and a second texture in the window. That is the next step when the copies cost too much, at 4K for example.

**Only H.264 and AAC in MP4 for now**, and `MediaSource.isTypeSupported` says so. YouTube has those up to 1080p. AV1 is the way to more: the decoder and the parser know it, but not every Mac has it in hardware, and a page can't ask that yet. VP9 and Opus come in WebM, which needs a parser of its own.

**Without a click or a key a page may only play what is muted**, as in other browsers.

What would change it: Blood Browser gets media of its own.
