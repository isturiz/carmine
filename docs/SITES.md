# Carmine on the real web

What Carmine makes of 102 public addresses, in Spanish and English, on 27 December 2026. Each was opened with `build/shot` at `main` e34c990, 44 of them also in a window 3,200 pixels high, and looked at. Nobody signed in anywhere and no form was sent. Pages change, so a row says what was seen that day.

- **good**: reads as the page means it. Small things may be missing.
- **usable**: the text is there, and something that a reader needs is missing or wrong.
- **broken**: what one came for isn't there.
- **S**: incomplete because scripts don't run yet. Look again when they do.

71 answered with their page: 45 good, 18 usable and 8 broken, all eight for want of scripts. 25 refused us or asked for a proof of being human, and 6 didn't load.

How many pages use a feature was counted in the HTML and the style sheets of 62 of them, fetched once. That a page uses it doesn't mean that its lack shows.

## Causes that show, by the pages they hit

| Pages | Cause | Package | State |
|---|---|---|---|
| 53 of 62 | a picture with `max-width: 100%`, or `width: 100%`, counts as 0 wide where its container fits its content: flex and grid items, floats, inline-blocks, table cells. Seen on two sites so far, a missing logo and missing book covers | `layout` | told |
| 38 of 62 | `-webkit-font-smoothing: antialiased` isn't read, so text is bolder than in other browsers on a Mac | `css`, `layout` | told |
| 23 of 71 | scripts (marked S) | `js`, `page` | under way |
| 20 of 62 | checkbox, radio, range, progress and meter are blank, and `<select>` (8) has no arrow | `paint` | told |
| 15 of 62 | `clip-path: polygon()` is read and ignored | `css`, `paint` | told |
| 9 of 62 | triangles made of borders lose their tip when the opposite side is 0 | `paint` | told |
| 8 of 62 | `background-clip: text` isn't there, so text with `color: transparent` can't be seen at all; `-webkit-text-fill-color` (9) isn't read | `paint`, `css` | told |
| 7 of 62 | a byte order mark at the start of a sheet swallows its first rule, usually `:root` or `@font-face` | `page` | told |
| 7 of 62 | inside an inline `<svg>`, `clip-path="url(#id)"` does nothing, and `<image>`, `<text>` and a `stop-color` from CSS are missing | `paint` | told |
| 4 of 62 | `<use href="file.svg#name">` points into another file | `page`, `paint` | told |
| 2 of 62 | `unicode-range: U+0000-00FF, …` loses that first range, so the font loads and shows no letter. Google Fonts writes it so for browsers it knows; to us it sends whole files without ranges | `css` | told |
| 1 | `flex: 1` in a column of automatic height collapses to 0 when `overflow` or `min-height: 0` takes the automatic minimum away. The pattern is common | `layout` | told |
| 1 | a flex item with `aspect-ratio` and a height shrinks below its width | `layout` | told |
| 1 | the styles inside shadow trees don't apply | `css` | told |
| 1 | `<button>` resets `white-space`, which it should inherit | `css` | told |

Fixed since the first look, and seen on the sites: SVG files (57 of 62 pages), inline `<svg>` (37), `srcset` without spaces after its commas (3; the pictures of BBC News), loads that hung behind an address with a `}` (xataka.com took 30 s and takes 2.5 s), web fonts (51), masks (31), servers that speak only TLS 1.2 (5 of 102: elmundo.es, marca.com, gov.co, tildes.net and recetasgratis.net now open), positioned boxes that were inline and landed below their line, and private characters of icon fonts that showed as `fl` from a font of the system.

`<source media>` (14 of 62) is read now too, but no site has shown it yet: the two that I had blamed on it have other causes.

The large empty fields at the top of news sites are places for advertising. They are empty in any browser that doesn't run the scripts of the advertisers.

### The causes in a few lines

```html
<!-- SVG files -->
<img src="logo.svg"> <a style="background: url(icon.svg)"></a> <a style="background: url('data:image/svg+xml,…')"></a>

<!-- pictures for several screens -->
<picture><source srcset="wide.webp" media="(min-width: 768px)"><img src="narrow.webp"></picture>
<img sizes="50vw" srcset="https://a.test/1.webp 240w,https://a.test/2.webp 480w">

<!-- triangle: 24 wide and 12 high, not cut at half its height -->
<i style="display:inline-block; border:12px solid transparent; border-top-color:red; border-bottom:0"></i>

<!-- an arrow made of two sides of a turned square -->
<i style="display:inline-block; width:8px; height:8px; border:2px solid; transform:rotate(45deg); clip-path:polygon(0 0,100% 0,100% 100%)"></i>

<!-- text painted with its background -->
<b style="background:linear-gradient(red,blue); background-clip:text; color:transparent">name</b>

<!-- must be one line high -->
<div style="display:flex; flex-direction:column"><div style="flex:1; overflow:auto">code</div></div>

<!-- the first item must stay 60 wide -->
<div style="display:flex; width:300px"><div style="aspect-ratio:1; height:60px"></div><div>text that needs more than one line in here</div></div>

<!-- must be as wide as the picture with that height -->
<div style="display:grid"><a style="justify-self:center"><img src="cover.jpg" style="width:100%; height:100px"></a></div>
<div style="display:flex"><a><img src="logo.svg" style="height:56px; max-width:100%"></a></div>

<!-- one line: the button inherits nowrap -->
<div style="white-space:nowrap; position:relative; width:0"><button style="position:absolute; right:0">Where is this?</button></div>
```

```css
/* EF BB BF comes first in the file */
:root { --text: #222 }
/* the tokens are U, +0000, -00FF: read them from the source, not from their value */
@font-face { font-family: A; src: url(a.woff2); unicode-range: U+0000-00FF, U+0131 }
```

## Used by many pages, not yet seen to spoil one

Tried on small pages of our own; none of these has an effect today. They go after the causes above.

| Pages of 62 | Feature | Package |
|---|---|---|
| 43 | `filter`: `blur`, `invert`, `grayscale`, `brightness`, `drop-shadow` | `paint` |
| 28 | `font-variant-*` and `font-feature-settings`, mostly `tabular-nums` (11). `text` has it since `Query.features`; `layout` has to pass it on | `layout` |
| 27 | `backdrop-filter` | `paint` |
| 22 | `columns` | `layout` |
| 19 | `@container` | `css`, `layout` |
| 18 | `::first-letter` | `css`, `layout` |
| 17 | `hyphens: auto` | `text`, `layout` |
| 16 | `text-wrap: balance`, `pretty` | `layout` |
| 16 | `mix-blend-mode` | `paint` |
| 8 | `conic-gradient` | `css`, `paint` |
| 7 | vertical `writing-mode` | `layout` |

Also seen on small pages only: value and placeholder of an `<input>` break into several lines when they are longer than the field (`layout`, told), `text-transform: uppercase` leaves `ß` (`layout`), and a `<legend>` stands below the border of its `<fieldset>` instead of on it (`layout`).

## Sites

The table is of e34c990 and isn't changed row by row when a cause goes; the next tour replaces it. Where the cause is only "SVG", the logo or icons are missing and nothing else. "Fonts" were there after `38fdda5`.

### News

| Site | Reads | What is wrong | Cause |
|---|---|---|---|
| bbc.com/news | usable | all pictures of the stories are missing, and the logo | `srcset` without spaces; SVG |
| bbc.com/mundo | good | logo; players ask for scripts | SVG; S |
| elpais.com | good | masthead | SVG |
| eltiempo.com | good | logo; colours and sizes from `:root` | SVG; byte order mark |
| theguardian.com | good | logo, menu button without its picture | SVG |
| nytimes.com | good | masthead | SVG |
| edition.cnn.com | usable, S | the header is black and empty | SVG; its menu is hidden until scripts show it |
| infobae.com | usable, S | header without logo and menu | SVG; scripts |
| eldiario.es | good | logo | SVG |
| lavanguardia.com | good | logo; one box waits for scripts | SVG; S |
| rtve.es/noticias | good | | |
| semana.com | good | logo, icons | SVG |
| espn.com | usable, S | scores and most pictures are missing | pictures in `data-src`; byte order mark |
| arstechnica.com | good | logo, icons | SVG |
| theverge.com | good | logo; thumbnails are narrow strips | SVG; `aspect-ratio` in flexbox |
| xataka.com | usable | takes 30 s; once it came without any style | connection; handshake |

### Shops

| Site | Reads | What is wrong | Cause |
|---|---|---|---|
| mercadolibre.com.co | usable, S | icons are boxes; the large pictures are missing | byte order mark before `@font-face`; scripts |
| falabella.com.co | usable, S | all pictures | their picture server refuses us (403) |
| casadellibro.com | usable | covers of the books; stars are bars; icons | `width: 100%` in a grid item; `clip-path`; SVG |
| thomann.de | good | icons of the shop's promises | SVG, also by `<use>` from a file |
| bandcamp.com | usable, S | only the header and one sentence | scripts |

### Public services

| Site | Reads | What is wrong | Cause |
|---|---|---|---|
| gov.uk (a list of services) | good | crown and search icon | SVG |
| nhs.uk (an illness) | good | logo; arrows in the path are squares | SVG; `clip-path` |
| usa.gov | good | search icon, icons of the topics; a box is cut off at its bottom | SVG; to be looked at again with them |
| irs.gov | good | logo, icons | SVG |
| european-union.europa.eu | usable, S | the large picture on top; logo; search icon | hidden until scripts show it; `max-width: 100%` in a flex item; not found yet |
| boe.es | good | crest | SVG |
| sede.agenciatributaria.gob.es | good | icons beside the headings | SVG |
| aemet.es | usable, S | the maps | scripts |
| dian.gov.co | good | | |
| medellin.gov.co | good | small icons; the dots of the slides are ovals | SVG; not found yet |

### Documentation and reference

| Site | Reads | What is wrong | Cause |
|---|---|---|---|
| developer.mozilla.org | usable, S | menus lie open over the text; icons; the live example | shadow trees; SVG; scripts |
| docs.python.org | good | logo | SVG |
| doc.rust-lang.org/book | good, S | the list of chapters | scripts |
| react.dev | usable | code without an editor is missing | `flex: 1` in a column |
| odoo.com/documentation | broken, S | the index of the whole manual comes first, because it is the version without scripts | scripts |
| postgresql.org/docs | good | the headings aren't in Open Sans | `unicode-range` |
| wiki.archlinux.org | good | icons | SVG as `mask` |
| w3.org/TR | good | logo | SVG |
| go.dev | good | logo | SVG |
| docs.rs | good | | |
| learn.microsoft.com | usable, S | header and table of contents | scripts |
| php.net | good | logo | SVG |
| cppreference.com | good | | |
| pypi.org | good | logo | SVG |
| es.wikipedia.org | good | logo, icons | SVG, also as `mask` |
| en.wikipedia.org | good | logo, icons, charts | SVG, also as `mask` |

### Code, forums and blogs

| Site | Reads | What is wrong | Cause |
|---|---|---|---|
| github.com (a repository) | usable, S | icons; dates and the README | SVG; scripts |
| gitlab.com (a repository) | usable, S | the list of files | scripts |
| news.ycombinator.com | good | logo and arrows for votes | SVG |
| meta.discourse.org | good | it is the version without scripts | |
| css-tricks.com | good | logo, one icon | SVG |
| jvns.ca | good | | |
| simonwillison.net | good | | |
| microsiervos.com | good | | |
| overreacted.io | good | the name of the site | `background-clip: text` |
| danluu.com | good | | |

### Search, maps, video and the rest

| Site | Reads | What is wrong | Cause |
|---|---|---|---|
| html.duckduckgo.com | good | | |
| bing.com | good | icons of the results | scripts |
| search.brave.com | good | icons | SVG |
| marginalia-search.com | good | | |
| google.com/search | broken, S | asks for scripts | scripts |
| openstreetmap.org | broken, S | the map; everything is in Times; a button breaks into three lines; arrows of the menus | scripts; byte order mark; `white-space` of `<button>`; triangle |
| google.com/maps | broken, S | empty | scripts |
| youtube.com | broken, S | grey boxes | scripts |
| ted.com/talks | usable, S | pictures of the talks | scripts |
| dailymotion.com | broken, S | empty | scripts |
| archive.org (a film) | usable, S | the player | scripts |
| mastodon.social | broken, S | asks for scripts | scripts |
| renfe.com | broken, S | bare text: its parts are elements that scripts define | scripts |
| seat61.com | good | the lists to choose from have no arrow | `<select>` |

## Didn't load

| Site | Why |
|---|---|
| elmundo.es, marca.com, gov.co, tildes.net, recetasgratis.net | only TLS 1.2 |
| lobste.rs | the server resets the connection, for `curl` too |

## Refused us

These answer with a page that wants a proof of being human, or with a refusal. It isn't our page to repair, and we don't try to get around it. Some may let us in once scripts run.

- Cloudflare: pccomponentes.com, decathlon.es, stackoverflow.com, meneame.net, forocoches.com, medium.com, dle.rae.es, apnews.com, exito.com, npmjs.com, ikea.com
- Akamai: npr.org, ebay.com, zara.com, seg-social.es. canada.ca too: it answers `curl` under its own name and leaves a request with ours waiting
- AWS: amazon.es, imdb.com
- Others: vimeo.com, mediavida.com, wordreference.com, startpage.com, forums.debian.net, reddit.com, old.reddit.com (sends to its sign-in)
