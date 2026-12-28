// Writes and reads JSON.
const people = []
for (let i = 0; i < 5000; i++) people.push({ id: i, name: "Person " + i, tags: ["a", "b", String(i % 7)], address: { street: "Street " + (i % 100), number: i / 4 }, active: i % 3 === 0, note: null })
let size = 0
let copy
for (let i = 0; i < 20; i++) {
  const text = JSON.stringify(people)
  size += text.length
  copy = JSON.parse(text)
}
if (copy.length !== 5000 || copy[4999].address.number !== 1249.75) throw new Error("json")
