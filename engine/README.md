# The engine

The page process of Carmine, as a Blood workspace of its own. `docs/DECISIONS.md`, 9, says why.

- `blood-browser/`: [Blood Browser](https://github.com/context-dot-dev/blood-browser), a submodule. Never edit it in place: what isn't in a patch is lost with the next version.
- `patches/`: what we change in it.
- `ipc/`, `mac/`, `film/`: shared with the browser process or the one that plays. They have to compile in both workspaces.
- `pkg`: a link, because tests of Blood Browser read their own sources from there.

`blood run vendor.main` in the root of the repository fetches the submodule and puts the patches on it. `blood run vendor.main -- newest` moves to the newest version; the workflow `engine` does that daily.

## Patches

`blood-0.0.25.patch` lets version 0.1.12, which is written for Blood 0.0.21, compile with 0.0.25:

- Four fields of `css` and `dom` that `layout`, `paint` and `web` read are `pub`: newer versions of Blood keep `priv` fields inside their package.
- `cookie_site` moves from `netio` to `net`, because the engine calls it and doesn't depend on `netio`.
- Two tests clone a string that they use twice.

Drop it when Blood Browser compiles with our version of Blood by itself.

`repaint.patch` adds `paint.repaint`, which brings a picture of a page up to date instead of drawing all of it. The engine is made for one picture at a time, and a window needs a hundred of them a second. When a page is scrolled the rows that stay in sight are moved, and only the new ones are drawn, together with what doesn't move with the page (`fixed`, `sticky`, animations) where it was and where it is. It has to be in their package `paint`, because it uses how far the ink of each box reaches, which is private there. Both files are new, so it fits other versions as long as those names stay. `engine/page/repaint_tests.blood` holds it to the picture that is drawn whole.

They could use it too, for `screencast` and for a window of their own.

`shadow-animation.patch` styles an animated element in a shadow tree by itself, as one in the document. Without it each step of an animation styled all of its outermost host again, which on reddit.com is the whole page: two spinners took 800 ms for each picture. Send it to them.

`depth.patch` makes each child of a `preserve-3d` element a plane of its own, with all that is in it. Without it, placed elements two levels down were drawn where they would be without the transform. On duckduckgo.com the closed menu lay over the results. Send it to them.

`fields.patch` draws the text of a field from where the field is scrolled to. The engine scrolls it, but always drew it from its start, so the end of a long text couldn't be seen. Send it to them.

`media.patch` adds Media Source Extensions: `MediaSource`, `SourceBuffer` and `SourceBufferList`, and media elements that play what is in them. The engine has none of it, and video sites play nothing without it. What the interfaces mean is in our package `film`; the patch makes objects, events and promises of it, and gives whoever embeds the engine the orders for a decoder (`Page.play_films`). Two new files hold nearly all of it. `navigator.mediaCapabilities` said that nothing can be played, and now says what `isTypeSupported` says.

`media-bindings.patch` is only what their generator makes of `tools/idl/xmedia.idl`, which is in `media.patch`. Never repair it by hand. For a new version leave it out, put the others on, run `python3 tools/idl/gen.py` in `blood-browser/`, and write it again from the changed `gen_*.blood`. The IDL file has its name because the generator numbers by it, and one that comes last changes the fewest numbers.

## When a new version doesn't fit

`vendor` stops and names the patch. Fetch the version, take out of the patch what they have fixed, repair the rest in `blood-browser/`, and write it again with `git -C engine/blood-browser diff > engine/patches/NAME.patch`. If they have a newer Blood than `engine/workspace.blood`, raise the `toolchain` there first: the root can stay where it is as long as `ipc` and `mac` compile with both.
