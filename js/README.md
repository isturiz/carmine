# js

ECMAScript 2025 in Blood, for scripts of pages. The package holds no capabilities and knows nothing of documents: whatever isn't in the language comes from an embedder. For pages that is `web`, for the conformance suite `test262`.

## From source to result

    source -> syntax (tree, scopes, early errors) -> compile (register code) -> vm (one loop)

- **`syntax`** parses a whole script at once and finds the early errors. Trees are arenas with `u32` handles. Nesting has a limit; past it there is a `SyntaxError`, never a trap.
- **`compile`** turns each function into 64-bit instructions over registers, all of them before the script runs. Variables stay in registers unless a closure, `eval` or `with` can see them; those live in cells.
- **`vm/run.blood`** is the loop. A call from a script to a script pushes a frame and stays in the loop, so recursion of scripts doesn't use the native stack. Built-in functions that call back into scripts do use it, and `Limits.native_depth` counts them.
- Generators and async functions keep their registers in the heap while they wait.

## Values and heap

- `Value` is 64 bits (`value.blood`): a double as it is, everything else in the space of negative quiet NaNs with a tag and a 32-bit handle.
- Objects, strings, cells, shapes and what special objects own lie in arenas of `Heap`. Handle 0 is none.
- A **shape** says which properties an object has, where they lie and what its prototype is. Each property instruction has a **site** that remembers the last shape and slot. Objects that lose properties or have very many get a dictionary instead, which no site remembers.
- Strings are Latin-1 or UTF-16, slices of shared buffers, or ropes that are joined when somebody reads them. Names of properties are interned.
- Tables with names that a page chooses use `VmOptions.key`, so that a page can't make names collide.

## Garbage collection

Precise mark and sweep. It runs **only between instructions** of a script, at a call or a backward jump, never inside a built-in function. So:

- A value that a native function got from the `Vm` stays alive until that function returns, even when it calls scripts in between.
- A value that outlives the call must be reachable: from an object that is, or reported by the embedder's `trace_roots` or `trace`.
- Objects never move. A handle stays good for as long as its object is alive, and is used again afterwards.

## For an embedder

The interface is `Host` in `vm/vm.blood` and `embed.blood`. `embed_tests.blood` has the smallest embedder there is.

**State.** `Host` is a service whose layer has no state, because its functions call scripts that call its functions again. What the embedder needs lies in a `std.hot` box; its handle is `vm.host_data`, and operations without a `Vm` get it as `data`. Never hold the box open while you call into the `Vm`: take out what you need, close it, then call. Inside `Host.call` provide the layer again: `provide { js.Host.X } { ... }`.

**Realms.** `Vm.new` makes realm 0, `new_realm()` another one with its own global object and built-ins. `vm.realms[r].global` is the global object, and `vm.realm` the current realm, which a call sets to that of its function. All realms of a `Vm` share the heap, so documents that can reach each other belong in one `Vm`.

**Running.** `run_script(source, url, line, host_id)` compiles and runs. `compile_handler(name, params, body, url, line)` makes the function of an `onclick` attribute. `call(f, this, args)` and `construct(f, args, target)` call a function. All fail with `Throw`; the exception is then in `vm.thrown`, and `error_info(v)` turns it into a message, an address, a line, a column and a stack for the console.

**Functions.** Each function of the embedder has a number. `define_host(object, rows, attrs)` defines rows of (name, number, length) on an object; `get x` and `set x` make accessors, `@@iterator` a symbol, and `PLAIN` makes them enumerable, as Web IDL wants. A call arrives at `Host.call(vm, id, a)`: `vm.this(a)`, `vm.arg(a, i)`, `a.n` and `a.target` (`new.target`) say how. `host_function` makes a function that carries three values, which `vm.native_of(a)` gives back. `host_constructor` makes the constructor of an interface.

**Host objects.** `new_host_object(proto, class, slot, exotic)` stands for something of the embedder's; both numbers are the embedder's own, and `host_of(v)` gives them back for such an object and `None` for any other. That is the brand check: a prototype or an ordinary object is never taken for one. An `exotic` object is asked for its own properties through `get_own`, `set_own`, `delete_own` and `own_keys`, before its ordinary ones; `None` or false leaves a key to those.

**The collector's hook.** `trace_roots(data, t)` runs once at the start of a collection, and reports what the embedder keeps itself: listeners, timers, wrappers of nodes that are in a document. `trace(data, class, slot, t)` runs once for each host object that is reached and reports what it keeps alive. Report with `t.value(v)`. Neither may call the `Vm`. `freed(data, class, slot)` says at the end of a collection that a host object is gone, so that the embedder can forget its wrapper. `collect_soon()` asks for a collection.

**Jobs.** Promises put jobs into a queue that the embedder empties: `run_jobs()`, or `run_job()` one at a time, which is false when none is left. A job of `queue_microtask` that throws raises its exception there; the jobs after it stay in the queue, so report it and go on. HTML wants that after each script and each callback when no script is running any more. `queue_microtask(f, arg)` adds one. `take_rejections()` afterwards gives the promises that nobody handles, and those that got a handler after they were reported.

**Modules.** `new_module(source, url, host_id)` parses one and `run_module(m)` gives the promise of its evaluation. What it imports comes out of `next_request()`: resolve the name, load it, and answer each with `finish_request(id, module, error)`. The engine asks once for each name in a module; the embedder's module map makes sure that one address is one module. `import_meta` fills `import.meta`.

**Interruption.** Every few thousand steps the loop asks `Host.interrupted(data)`. True ends the script with an exception that no `catch` and no `finally` sees, and `vm.stopped` is set. A native function that gets a `Throw` while it is set passes it on. Call `resume_scripts()` before the next script runs. `vm.max_steps` does the same by count, for tests.

**Limits.** `VmOptions.limits` bounds bytes, stack, frames and native depth. Too deep a recursion is a `RangeError` that the script can catch; too much memory stops the script as an interruption does. Neither is ever a trap.

**Clock.** `now` and `utc_offset` answer `Date`. The embedder decides how exact they are.

## Checking it

`test262` runs the public suite and compares with `tests/expected/test262.txt`; `--stress` collects garbage at every call and loop, which finds values that nobody reported. `bench/js` has programs to measure.

Missing: Temporal, `Atomics`, `using`, `Array.fromAsync`, base64 for `Uint8Array`, `Intl` (until then `toLocaleString` gives what `toString` does), and tail calls.

`unicode/*.blood` is generated by `test262/unicode.blood`.
