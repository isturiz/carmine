# web

What a page's scripts see besides the language: the document as objects, events, timers, fetch. The language is in `js`, whose README explains the words used here (host object, `Host`, the collector's hook).

## How a call finds its code

The interfaces come from the standards, in Web IDL. `web/idl` reads them and writes `tables.blood`, `names.blood` and `dispatch.blood`; nobody edits these three. From the tables, `faces.blood` builds a prototype and a constructor for each interface when a document gets its scripts. A call then goes this way:

1. `bind.blood` looks up the member, checks that `this` is an object of its interface, and has `convert.blood` turn the arguments into the types that the IDL asks for, with their defaults.
2. What needs no code of its own is answered from the tables: attributes that reflect a content attribute (`[Reflect]`, about 280 of them), `on...` handlers, the attributes that an event gets from its constructor, and constants. A class of events whose members all come from its constructor needs no code at all.
3. Everything else goes to an arm in a function `impl_...`.

A member without an arm **isn't there**: `'foo' in element` is false, as in a browser that lacks it. Pages test for that, so never add an arm that only pretends. The generator prints what an interface still lacks.

## Adding a member or an interface

1. Build the generator while everything still compiles: `blood build web.idl.main -o build/idl`. (Afterwards the workspace doesn't load until the tables know your new names.)
2. Write arms. A file of `web` has one function `fn impl_NAME(mut vm: js.Vm, op: u32, me: u64, a: js.Args) -> js.Value needs { js.Host, Page } fails { js.Throw }`, where NAME is the file's, and in its `match op` one arm for each member:

   | Arm | For |
   |---|---|
   | `NODE_FIRST_CHILD` | getting `Node.firstChild`, or calling an operation |
   | `SET_NODE_TEXT_CONTENT` | setting an attribute |
   | `NEW_URL_SEARCH_PARAMS` | the constructor |
   | `PAIRS_URL_SEARCH_PARAMS` | pair number `a[0]` of an interface with `iterable<K, V>`, or `js.EMPTY` past the end |

   The name is that of the interface **or mixin** that declares the member: `PARENT_NODE_APPEND`, not `ELEMENT_APPEND`. An arm that the IDL doesn't know is an error.
3. Run `build/idl FOLDER`, where FOLDER is `interfaces/` of web-platform-tests (`third_party/wpt/interfaces` by default). It finds the arms, numbers them and writes the tables. After a merge conflict in the three files, run it again instead of resolving it.

An interface exists as soon as it has an arm, or when the code names it (`I_HTML_DIV_ELEMENT`), or when it inherits from `Event` or `HTMLElement`. Files of IDL that are read are listed in `web/idl/main.blood`.

## In an arm

- `me` is the object that the member was called on. For nodes and what belongs to a node, `node_in(me)` is the node; `class_in(me)` is its interface.
- `vm.arg(a, i)` is converted already. A string is a string value (`text_of`), a number a number (`v.as_f64()`), a node an object of the right interface (`node_of`; `dom.NONE` for null). An optional argument without a default is undefined when it is missing. Unions, sequences and overloads that differ come as they are. `read_dict(vm, v, D_EVENT_INIT)` reads a dictionary, and `EVENT_INIT_BUBBLES` is the place of a field in what it gives.
- `wrap(vm, node)` gives the object of a node, always the same one; `vm.string(s)` a string.
- Attributes that know only certain values (`form.method`, `img.loading`) are rows of the table in `limited.blood`.
- `fail dom_error(mut vm, "NotFoundError", "...")` throws a `DOMException`, `fail vm.type_error("...")` a `TypeError`.
- `world(vm) { w => ... }` opens the state: the document and all that belongs to it. Keep it short, and never call a script, `wrap` or anything else with `vm` inside. A script can do anything in between, so look again at what you knew before you called one.
- `fire(mut vm, spot, I_EVENT, "change", bubbles, cancelable, composed)?` fires an event of the browser's own and is false when a listener called `preventDefault`; `node_spot(n)` is the target. For one with fields: `own_event`, put them in, `dispatch`.
- What a script can't do by itself asks the page around it, through the service `Page`.
- Changes of the tree go through `tree.blood`, those of attributes through `change_attr`, never straight to `dom.Document`: what mutation observers are told depends on it, and custom elements will.

## Objects that aren't nodes

`HostData.class` is the interface and `slot` a number of your choice. Something that belongs to a node puts the node in the low 32 bits. An `Attr` is a `Node` for scripts but not in the document's arena, so its `me` is a place in `World.attrs`; `node_of` gives `dom.NONE` for it. Something with data of its own gets a `js.Slab` in `World`, and three more places know of it, all in `wrap.blood`: `trace_object` (what it keeps alive), `forget_object` (it is gone, free its place), and for objects that must stay the same as long as their node, `World.kept`.

## For the page

The page around a document implements the service `Page` and drives `Scripts`:

- `open` gives a document its scripts. They have the document while they run; `Scripts.swap(mut doc)` hands it over before a call and takes it back after it, so that the page uses its own in between. `close` ends everything.
- **Reading:** `begin`, then `feed` what comes and `finish` at the end, and call `read` until it says `Done`. It runs scripts on the way and stops at `Script` when one has to come first, or a style sheet (`Page.blocks_scripts`): call `read` again after each answer and each sheet.
- **Files:** `Page.fetch` asks for one, `Scripts.answer` with the same number gives it.
- **The loop:** `turn` when `next_due` says so, `frame` before drawing when `wants_frame`, `loaded` when everything else of the page has come and `is_loading` is false.
- **Time:** `Page.is_overdue` is asked while a script runs. True ends that script; the page goes on.

What comes in this way must not call `Scripts` again from inside of `Page`.

## Checking it

`blood run --release web.suite.main` runs the tests of web-platform-tests that use `testharness.js`, without a layout, and compares with `tests/expected/harness.txt`: how many tests of each file pass. `-v` names what fails and why, a path runs a part, `--update` writes the list. Renew it in the commit that makes more pass.
