// Loops over numbers in arrays and typed arrays, and calls of small functions.
function sieve(n) {
  const composite = new Uint8Array(n + 1)
  let count = 0
  for (let i = 2; i <= n; i++) {
    if (composite[i]) continue
    count++
    for (let j = i * i; j <= n; j += i) composite[j] = 1
  }
  return count
}
if (sieve(2000000) !== 148933) throw new Error("sieve")
const n = 120
const a = [], b = [], c = []
for (let i = 0; i < n; i++) {
  a.push([]); b.push([]); c.push([])
  for (let j = 0; j < n; j++) { a[i].push(i + j * 0.5); b[i].push(i - j * 0.25); c[i].push(0) }
}
for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
  let sum = 0
  for (let k = 0; k < n; k++) sum += a[i][k] * b[k][j]
  c[i][j] = sum
}
if (Math.round(c[3][4]) !== 301900) throw new Error("matrix " + c[3][4])
function fib(n) { return n < 2 ? n : fib(n - 1) + fib(n - 2) }
if (fib(30) !== 832040) throw new Error("fib")
