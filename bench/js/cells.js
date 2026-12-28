// A spreadsheet: cells that depend on others are worked out again when one changes.
// Closures, maps, sets, and objects whose fields hold functions.
class Cell {
  constructor(sheet, name, rule) { this.sheet = sheet; this.name = name; this.rule = rule; this.value = 0; this.stale = true; this.readers = new Set() }
  read(reader) {
    if (reader) this.readers.add(reader)
    if (this.stale) { this.value = this.rule(name => this.sheet.cell(name).read(this)); this.stale = false; this.sheet.work++ }
    return this.value
  }
  set(value) { this.rule = () => value; this.spoil() }
  spoil() { if (this.stale) return; this.stale = true; for (const r of this.readers) r.spoil(); this.readers.clear() }
}
class Sheet {
  constructor() { this.cells = new Map(); this.work = 0 }
  cell(name) { return this.cells.get(name) }
  define(name, rule) { this.cells.set(name, new Cell(this, name, rule)) }
}
const sheet = new Sheet()
const rows = 60, columns = 20
for (let r = 0; r < rows; r++) for (let c = 0; c < columns; c++) {
  if (r === 0) sheet.define(`${c}:0`, () => c)
  else sheet.define(`${c}:${r}`, get => (get(`${c}:${r - 1}`) + get(`${(c + 1) % columns}:${r - 1}`)) % 1000)
}
sheet.define("sum", get => { let s = 0; for (let c = 0; c < columns; c++) s += get(`${c}:${rows - 1}`); return s })
let last = 0
for (let i = 0; i < 60; i++) { sheet.cell(`${i % columns}:0`).set(i); last = (last * 31 + sheet.cell("sum").read()) % 1000003 }
if (sheet.work < 30000) throw new Error("cells: too little work " + sheet.work)
