# Third-party material

What this repository contains that others made, and under which terms.

| What | Where | From, and which revision | License |
|---|---|---|---|
| The engine for HTML, CSS, layout, painting and JavaScript | `engine/blood-browser`, a submodule, so its files aren't in this repository. `engine/patches/` quotes the lines that it changes | https://github.com/context-dot-dev/blood-browser, tag v0.1.12, commit a14972a3 | MIT, copyright 2026 Context.dev and Blood Browser contributors; text in its `LICENSE`. What it took from others is in its `THIRD-PARTY.md`, and a program built with it has to carry those notices too: `app.bundle.main` puts them into the app |
| Public Suffix List, as a table | `net/suffixes.blood`, made by `net/psl` | <https://publicsuffix.org/list/public_suffix_list.dat> | [Mozilla Public License 2.0](https://mozilla.org/MPL/2.0/), which covers that file only |

No font of the system is in this repository, nor a part or an outline of one. Tests that need them read them from macOS where they are.
