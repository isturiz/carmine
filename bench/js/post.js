// A post office: clerks of four kinds take letters from their trays and pass them on.
// Small classes, method calls that go to different functions, and linked lists.
class Letter { constructor(from, weight) { this.from = from; this.weight = weight; this.stamps = 0; this.next = null } }

class Tray {
  constructor() { this.first = null; this.last = null; this.size = 0 }
  put(letter) {
    letter.next = null
    if (this.last === null) this.first = letter; else this.last.next = letter
    this.last = letter
    this.size++
  }
  take() {
    const letter = this.first
    if (letter === null) return null
    this.first = letter.next
    if (this.first === null) this.last = null
    this.size--
    return letter
  }
}

class Clerk {
  constructor(office, name) { this.office = office; this.name = name; this.tray = new Tray(); this.done = 0 }
  get busy() { return this.tray.size > 0 }
  turn() {
    const letter = this.tray.take()
    if (letter === null) return false
    this.done++
    this.handle(letter)
    return true
  }
}
class Weigher extends Clerk { handle(letter) { letter.weight = (letter.weight * 7 + 3) % 101; this.office.send(letter.weight > 49 ? "stamper" : "sorter", letter) } }
class Stamper extends Clerk { handle(letter) { letter.stamps += 1 + (letter.weight >> 5); this.office.send("sorter", letter) } }
class Sorter extends Clerk {
  constructor(office, name) { super(office, name); this.shelves = [0, 0, 0, 0, 0, 0, 0, 0] }
  handle(letter) { this.shelves[letter.from & 7]++; this.office.send(letter.stamps < 3 ? "weigher" : "carrier", letter) }
}
class Carrier extends Clerk { constructor(office, name) { super(office, name); this.stamps = 0 } handle(letter) { this.stamps += letter.stamps; this.office.delivered++ } }

class Office {
  constructor() {
    this.delivered = 0
    this.clerks = { weigher: new Weigher(this, "weigher"), stamper: new Stamper(this, "stamper"), sorter: new Sorter(this, "sorter"), carrier: new Carrier(this, "carrier") }
    this.order = Object.values(this.clerks)
  }
  send(name, letter) { this.clerks[name].tray.put(letter) }
  run() { let busy = true; while (busy) { busy = false; for (let i = 0; i < this.order.length; i++) if (this.order[i].turn()) busy = true } }
}

let check = 0
for (let day = 0; day < 40; day++) {
  const office = new Office()
  for (let i = 0; i < 2000; i++) office.send("weigher", new Letter(i, i % 97))
  office.run()
  if (office.delivered !== 2000) throw new Error("post: " + office.delivered)
  check += office.clerks.carrier.stamps
}
if (check % 40 !== 0) throw new Error("post: days differ")
