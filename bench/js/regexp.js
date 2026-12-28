// Finds and replaces with regular expressions in a long text.
let text = ""
for (let i = 0; i < 4000; i++) text += `user${i}@example${i % 50}.com wrote on 2024-0${1 + i % 9}-1${i % 10}: see https://site${i}.org/path/${i}?q=${i * 7}\n`
let found = 0
for (let round = 0; round < 10; round++) {
  found += text.match(/[\w.]+@[\w.]+\.\w+/g).length
  for (const m of text.matchAll(/(\d{4})-(\d{2})-(\d{2})/g)) found += m[1] === "2024" ? 1 : 0
  found += text.replace(/https?:\/\/([^\s\/]+)\/(\S*)/g, (all, host, path) => host + "|" + path).length > 0 ? 1 : 0
  found += text.split(/\r?\n/).length
}
if (found !== 10 * (4000 + 4000 + 1 + 4001)) throw new Error("regexp: " + found)
