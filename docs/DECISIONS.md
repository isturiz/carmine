# Decisions

Newest last. Each entry: what, why, what would change it. Add an entry for a choice that would cost more than a day to undo.

## 1. Our own engine, not Blood Browser or blood-web (2026-12-27)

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
