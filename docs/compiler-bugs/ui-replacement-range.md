# `ui` adds an accented letter instead of replacing the plain one

Blood 0.0.25, package `ui`, macOS.

Holding a letter on a Mac opens a popup with its accents. Whoever chooses `á` there expects it in the place of the `a` that is already typed. macOS says so in the second argument of `insertText:replacementRange:`. `UiMetalView` in `mac/shell_mac.m` drops that argument, as `setMarkedText:selectedRange:replacementRange:` does, and `EV_COMMIT` has no place for it. The field then has `aá`.

The smallest program:

```blood
namespace accent

@derive(Eq) pub enum Msg { Typed { text: str } }
pub struct Page { text: str = "" }

fn draw(p: Page, mut v: ui.View<Msg>) { v.field("text", "Text", p.text, ui.FieldSpec {}, { move text => Msg.Typed { text } }) }
fn on(mut p: Page, move msg: Msg, mut _cmds: ui.Cmds<Msg>) { match move msg { .Typed { text } => p.text = text } }

pub fn main() -> u8 { provide { ui.WindowHost } { ui.app.run("Accent", 320.0, 60.0, Page {}, draw, on) } }
```

Click the field, hold `a`, choose `á`.

What was seen: the same call, made by a program on the view of a Carmine window, inserted `á` and replaced nothing, in a field of `ui` and in one of a page. Nobody has watched the popup itself yet, because macOS only offers it in the app that is in front.

What we do: `mac.Windows.repeat_held_keys` turns the popup off for Carmine, so a held letter repeats. Accents still come with dead keys and with Option. Once `ui` passes the range on, `ipc.Input` needs it too, and the call can go.
