# Why CSS tests fail

The tests of WPT's `css/` folders that need no scripts, at 66e15b9a, against `main` at e1402f9 on 27 December 2026: 13,865 ran, 8,774 passed. 590 more pass as soon as the runner can ask `text` for exact glyphs, without the thickness that macOS adds. The numbers below are of the 4,501 failures that are left then.

Each failing test counts once, for the first cause that fits it, so a fixed cause can uncover another one. "Of" says how many tests use the feature at all: where many of them pass, the feature works and a detail is wrong. Causes were found by what `css` refuses, by the features that go with failure, and by looking at samples of the pictures. Those marked * were also measured, by changing the code and counting.

| HTML tests | Ran | Pass | With exact glyphs |
|---|---|---|---|
| `css-flexbox` | 1,050 | 71.9% | 72.5% |
| `css-grid` | 1,921 | 32.4% | 35.1% |
| `css-grid` without `grid-lanes` | 911 | 56.1% | 61.8% |
| `css-backgrounds` | 478 | 68.4% | 69.7% |
| `CSS2` (its 5,621 XHTML tests: 78.2% and 85.4%) | 335 | 77.0% | 77.6% |

## css

| Tests | Of | Cause | For example |
|---|---|---|---|
| 367 | 391 | `::first-letter` has no styles; layout then has to split the letter and its punctuation off | `CSS2/selectors/first-letter-punctuation-180.xht` |
| 192 * | 195 | `ch`, `ex` and `cap` are fixed parts of an em. They need the font: Ahem's `ch` is 1em | `css-text/overflow-wrap/overflow-wrap-break-word-008.html` |
| 118 | 127 | values of `line-clamp` that are refused: `auto`, `no-ellipsis`, `continue` | `css-overflow/line-clamp/line-clamp-auto-033.html` |
| 52 | 112 | `@namespace`, namespaces of attributes; the browser's rule for `q` also styles a `q` that isn't HTML | `selectors/old-tests/css3-modsel-126.xml` |
| 50 | 101 | `stretch` as a width or height | `css-sizing/stretch-function-replaced-aspect-ratio-contribution-001.html` |
| 47 | 309 | relative colours from `currentcolor`, older system colours | `css-color/relative-currentcolor-displayp3-01.html` |
| 39 | 74 | `::first-line` has no styles | `CSS2/selectors/pseudo-002.xht` |
| 28 | 48 | `background-repeat: space` and `round`: `Background.repeat_x` is a `bool` and can't say them to `paint` | `css-backgrounds/background-repeat-space-4.html` |
| 26 | 57 | `contain-intrinsic-size` is refused | `css-sizing/contain-intrinsic-size/contain-intrinsic-size-016.html` |

## layout

| Tests | Of | Cause | For example |
|---|---|---|---|
| 373 | 736 | vertical `writing-mode`: 149 in grid, 130 in flexbox | `css-grid/alignment/grid-justify-baseline-005.html` |
| 148 | 379 | `line-clamp` with values that `css` takes: around floats, positioned boxes and nested blocks. `-webkit-line-clamp` must do nothing without `display: -webkit-box` | `css-overflow/line-clamp/webkit-line-clamp-001.html` |
| 125 | 329 | spaces at the end of a line in `pre-wrap` and `break-spaces` | `css-text/white-space/pre-wrap-align-right-002.html` |
| 85 | 811 | text and boxes from right to left | `CSS2/bidi-text/unicode-bidi-applies-to-015.xht` |
| 76 | 963 | white space that collapses or hangs, balanced lines | `css-text/line-breaking/segment-break-transformation-removable-2.html` |
| 73 | 362 | `aspect-ratio` with minimum sizes and in flex items | `css-sizing/aspect-ratio/flex-aspect-ratio-043.html` |
| 72 | 304 | flexbox: `start`, `end`, `left`, `right` and `safe` on reversed axes (31), widths of columns that wrap (20), tables as items (13), percentage heights (8) | `css-flexbox/intrinsic-size/col-wrap-006.html` |
| 67 | 448 | baselines in grid and flexbox, `last baseline` | `css-flexbox/intrinsic-size/col-wrap-baseline-001.html` |
| 52 | 461 | `subgrid`, besides those that are also vertical | `css-grid/subgrid/line-names-008.html` |
| 49 | 156 | `text-align: match-parent`, `justify-all` | `css-text/text-align/text-align-match-parent-root-rtl.html` |
| 43 | 339 | floats: rule 3, and beside blocks of their own context | `CSS2/floats/floats-rule3-outside-left-002.xht` |
| 38 | 259 | `repeat(auto-fit)`: empty tracks collapse | `css-grid/alignment/grid-content-distribution-with-collapsed-tracks-024.html` |

## paint

| Tests | Of | Cause | For example |
|---|---|---|---|
| 117 | 444 | inline `<svg>` isn't drawn | `css-transforms/skewX/svg-skewx-006.html` |
| 78 | 167 | 3D transforms; `css` refuses `perspective`, `transform-style` and `backface-visibility` | `css-transforms/preserve3d-pseudo-element.html` |
| 38 | 52 | `background-clip: text` and `border-area` | `css-backgrounds/background-clip/clip-border-area-text.html` |
| 30 | 114 | `background-origin` and `background-clip` with translucent borders and round corners | `css-backgrounds/background-clip-padding-box-with-border-radius-003.html` |
| 27 | 206 | SVG files as backgrounds without a size of their own | `css-backgrounds/background-size/vector/zero-height-ratio-auto-5px.html` |

## text

| Tests | Of | Cause | For example |
|---|---|---|---|
| 590 * | | the runner needs a switch for exact glyphs | `CSS2/text/white-space-processing-046.xht` |
| 136 | 136 | edges of Ahem between two pixels, off by at most 64 of 255, for example at 16px. To decide: a rule of ours, or whole pixels in the exact mode | `CSS2/fonts/font-family-applies-to-001.xht` |
| 101 | 344 | `line-break` (which `css` refuses), `word-break` and `overflow-wrap` | `css-text/overflow-wrap/overflow-wrap-min-content-size-002.html` |
| 61 | 64 | control characters must be visible | `css-text/white-space/control-chars-081.html` |
| 43 | 79 | `hyphens`, `hyphenate-character` | `css-text/hyphens/hyphens-vs-float-clearance-001.html` |
| 38 | 133 | `text-transform` of special letters | `css-text/text-transform/text-transform-lowercase-102.xht` |

## Later, or for others

- 891 `grid-lanes`, a draft that no part has begun. It is two thirds of what grid fails.
- 78 new text properties: `text-autospace`, `word-space-transform`, `text-fit`, `hanging-punctuation`, `text-justify`, `wrap-inside`.
- 62 `<iframe>`, `<object>`, `<video>` and `<canvas>`, which the runner doesn't load.
- 57 `calc-size()` and other new functions; 35 scroll markers; 29 `flex-wrap: balance`; 25 columns.
- 268 in groups below 40: transforms 36, `text-overflow` 32, collapsed borders with positioned boxes 30, form controls 25, counters 25, and smaller ones.
- 267 without a cause yet, spread over many folders.
