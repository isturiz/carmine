# Carmine

A web browser written from scratch in [Blood](https://blood-lang.org): its own HTML, CSS, layout, text, painting, JavaScript and networking code, and a native window. macOS on Apple silicon first.

> [!WARNING]
> **Carmine is an experiment, days old.** It opens and shows real sites, but scripts don't run in pages yet, so many sites are incomplete. Nobody has audited its security or the TLS it uses. Don't sign in anywhere with it, and don't use it for anything that matters.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/design/pictures/classic-dark-new-tab.png">
  <img alt="The new tab page in Carmine's default style, with a clock and four favourite sites" src="docs/design/pictures/classic-light-new-tab.png">
</picture>

The interface is data, so it can be exchanged as a whole. This is the second style, with tabs at the side. The sites in these pictures are invented and the page is a drawn stand-in.

<img alt="Carmine with its tabs in a column at the left, showing a drawn test page" src="docs/design/pictures/side-light-page.png">

## Where it stands

Live pages load over HTTPS, each in a locked-in process, and go through Carmine's own HTML, CSS, layout, text and painting code. The JavaScript engine passes 86% of test262 and is being connected to pages. [`docs/STATE.md`](docs/STATE.md) has the list of what the first version must do, and what is done. [`docs/PLAN.md`](docs/PLAN.md) has the phases after that, each with a measurable end.

## What it aims for

- **Nothing borrowed from another browser.** No Chromium, WebKit or Gecko. Specifications and public test suites are the guide.
- **Pages locked in.** Each site runs in a process that can't open files or sockets, and the engine's packages declare no capabilities, which the compiler checks.
- **An interface you can exchange**, arrangement and all, not only its colours.

## Build

You need a Mac with Apple silicon, macOS 15 or later, the Xcode Command Line Tools and Blood. `workspace.blood` pins the version, which Blood fetches by itself.

```sh
blood check && blood test
blood run app.bundle.main      # builds build/Carmine.app
```

## How it is made

Coding agents write most of the code. [`CLAUDE.md`](CLAUDE.md) holds the rules they work by, [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) the design, and [`docs/DECISIONS.md`](docs/DECISIONS.md) the choices with their reasons. [`RUNBOOK.md`](RUNBOOK.md), in Spanish, explains how to let them work unattended.

## License

[MIT](LICENSE). The code of others, when there is any, is listed in `THIRD-PARTY.md` with its own terms.

Carmine has no connection with Anomaly, the makers of Blood, with Brave Software, or with any other browser.
