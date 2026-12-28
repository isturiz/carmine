// Sorts numbers with a function, strings without one, and records by a field.
let seed = 12345
function random() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed }
for (let round = 0; round < 5; round++) {
  const a = Array.from({ length: 50000 }, random)
  a.sort((x, y) => x - y)
  for (let i = 1; i < a.length; i++) if (a[i - 1] > a[i]) throw new Error("sort numbers")
  const s = a.slice(0, 20000).map(x => "k" + (x % 99991))
  s.sort()
  for (let i = 1; i < s.length; i++) if (s[i - 1] > s[i]) throw new Error("sort strings")
  const r = a.slice(0, 20000).map((x, i) => ({ key: x % 1000, at: i }))
  r.sort((x, y) => x.key - y.key)
  for (let i = 1; i < r.length; i++) if (r[i - 1].key > r[i].key || r[i - 1].key === r[i].key && r[i - 1].at > r[i].at) throw new Error("sort records")
}
