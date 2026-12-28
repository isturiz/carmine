# The style `classic`

The default interface, in points. The numbers live in `look/styles.blood`; when they change, this page follows. There were no pictures in `docs/design/reference/` when it was made, so the arrangement comes from the description in `docs/ARCHITECTURE.md`. Colours, icons, the picture on the new tab page and the app's icon were made for Carmine.

## From top to bottom

| Part | Height | Holds |
|---|---|---|
| Tab strip | 37 | 80 points left free for the system's buttons, tabs of 30, a button for a new tab, a list of all tabs when they don't fit, empty room to hold the window by |
| Toolbar | 44 | back, forward, reload or stop, bookmark, address bar, side panel, menu |
| Bookmarks bar, when it's on | 34 | bookmarks up to 168 wide |
| Edge | 1 | |
| Page | the rest | the page's picture, pixel for pixel |

The title bar of macOS is 32 points high, and the middle of its buttons is at 16 (measured on macOS 27). The tabs have theirs at 17. `ui` can't move the buttons, so the strip is as low as they need.

## Tabs

236 wide while there is room, then all of them shrink together, 4 apart. Below 104, the tab in front shows its icon and its button to close, and the others icon and title. Below 60 only the icon is left. At 30 they stop shrinking: the strip then shows as many as fit around the one in front, and a button lists all of them.

The tab in front has the toolbar's colour and a small shadow. Others get a colour under the mouse, and their button to close appears there too. A thin line stands between two tabs when neither is in front.

## Address bar

32 high, at most 1040 wide, in the middle of what the buttons leave. At rest it shows a sign for the connection, the host in medium weight, and the rest of the address dimmed. Pressed, it becomes a field with the whole address selected and a ring of 2 points. Lines below it are 30 high: the first is always what Enter does.

These are the same in every style:

- An encrypted page has a lock. A plain one has a sign and the words "No es seguro", and so has a site with a bad certificate.
- A host that is too long loses its beginning, never its end. Letters outside ASCII are shown escaped.
- An address that a page wants to open is shown only once it has arrived.

## Other parts

| Part | Size |
|---|---|
| Buttons | 30 by 30, icons of 18 with strokes of 1.6 |
| Menus | 292 wide, lines of 30, corners of 12 |
| Side panel | 300 wide, lines of 44 |
| Card about the site, questions | 340 wide, corners of 14 and 12 |
| Find in page | 380 by 44, 16 from the right |
| Settings | a column of 640 |
| New tab page | clock of 84 points, tiles of 56 in steps of 108, at most six across |

Type is the system's: 13 for text, 13.5 in the address bar, 11 for notes, 17 for titles, 24 for headings.
- **Files**: cards of 340 points in the lower right corner of the page, the newest at the bottom, four at most. Each has the file's name, shortened in the middle so that its ending stays in sight. First it asks, naming the site that sends the file and the size. Then a bar shows how much has come, and in the end where the file is. The cards stay when the tab changes, and the page around them can be used.
- **Questions**: a card of 404 points at the top of the page, 32 below the toolbar, over a veil in the colour of the frame. It never covers the tabs, the toolbar or the address bar, which all go on working. A page's question names its site in the title. Enter is the filled button and Escape the other one, except where something would be lost: there both keys stay. A tab that waits for an answer behind others shows a warning sign in place of its icon.

## Colours

`light`, `dark` and one palette for private windows, which looks the same in both. A private window also says so in words. The neutrals carry a trace of the accent, carmine: `#A5123F` on light grounds, `#FF86A3` on dark ones. Text that people have to trust has a contrast of 4.5 or more in all palettes, also under the mouse; `look/style_tests.blood` checks it.

Weak fills, such as the one under the mouse, are worked out over the colour below them before they are drawn. `ui` mixes them in linear light, which makes them too strong on dark grounds.

## The other style

`side` has the tabs in a column of 232, a toolbar of 38 with a round address bar of 28, and the page as a sheet with corners of 10, set 8 into the frame.

## Pictures

`pictures/` holds a selection. All of them, 80, come from

```sh
blood run app.gallery.main FOLDER [PART OF A NAME]
```

It needs the GPU but opens no window. The sites, bookmarks and history in them are invented, all under `.example`, their icons are letters, and the pages are drawn from numbers. The three round buttons are painted in, because they belong to macOS and `ui` leaves them out.
