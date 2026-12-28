// Builds strings from small pieces, by joining and by an array, and takes them apart again.
let total = 0
for (let round = 0; round < 20; round++) {
  let s = ""
  for (let i = 0; i < 50000; i++) s += "item " + i + ";"
  const parts = s.split(";")
  let t = []
  for (const p of parts) if (p.length > 0) t.push(p.slice(5).toUpperCase())
  const joined = t.join(",")
  for (let i = 0; i < joined.length; i++) if (joined.charCodeAt(i) === 44) total++
}
if (total !== 20 * 49999) throw new Error("strings: " + total)
