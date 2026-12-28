# Carmine

A web browser written in [Blood](https://blood-lang.org): a native window with its own network and locked-in page processes, around the engine of [Blood Browser](https://github.com/context-dot-dev/blood-browser). macOS on Apple silicon first.

> [!WARNING]
> **Carmine is an experiment, days old.** It opens real sites and runs their scripts, but not their sound, film or frames, and nobody has used it for long. Nobody has audited its security or the TLS it uses. Don't sign in anywhere with it, and don't use it for anything that matters.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/design/pictures/classic-dark-new-tab.png">
  <img alt="The new tab page in Carmine's default style, with a clock and four favourite sites" src="docs/design/pictures/classic-light-new-tab.png">
</picture>

The interface is data, so it can be exchanged as a whole. This is the second style, with tabs at the side. The sites in these pictures are invented and the page is a drawn stand-in.

<img alt="Carmine with its tabs in a column at the left, showing a drawn test page" src="docs/design/pictures/side-light-page.png">

## Where it stands

Live pages load over HTTPS, each in a locked-in process. Of 102 public sites none ended a page, and maps, forums and newspapers work with their scripts: [`docs/SITES.md`](docs/SITES.md). An engine of our own, which came first, is kept in the branch `own-engine`. [`docs/STATE.md`](docs/STATE.md) has the list of what the first version must do, and what is done. [`docs/PLAN.md`](docs/PLAN.md) has the phases after that, each with a measurable end.

## What it aims for

- **Blood from top to bottom.** No Chromium, WebKit or Gecko. The engine is Blood Browser's, with a few small patches, and follows its new versions.
- **Pages locked in.** Each site runs in a process that can't open files or sockets, and the engine's packages declare no capabilities, which the compiler checks.
- **An interface you can exchange**, arrangement and all, not only its colours.

## Build

You need a Mac with Apple silicon, macOS 15 or later, the Xcode Command Line Tools and Blood. `workspace.blood` pins the version, which Blood fetches by itself.

```sh
blood run vendor.main          # fetches the engine and puts our patches on it
blood check && blood test
blood run app.bundle.main      # builds build/Carmine.app
```

## How it is made

Coding agents write most of the code. [`CLAUDE.md`](CLAUDE.md) holds the rules they work by, [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) the design, and [`docs/DECISIONS.md`](docs/DECISIONS.md) the choices with their reasons. [`RUNBOOK.md`](RUNBOOK.md), in Spanish, explains how to let them work unattended.

## License

[MIT](LICENSE). The code of others, when there is any, is listed in `THIRD-PARTY.md` with its own terms.

Carmine has no connection with Anomaly, the makers of Blood, with Brave Software, or with any other browser.
