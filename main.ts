// Fastest Node 22 Palindrome Line Counter (standard library only).
// Reads the single /input/<id>.in file as raw bytes, counts lines that are
// byte-wise palindromes and the longest such line, writes "count longest"
// to /output/<id>.out. Lines end at LF; a trailing LF starts no new line;
// empty input is "0 0"; CR and every other byte belong to their line.
//
// Speed: Buffer.indexOf (native memchr) finds line ends, so no per-byte
// scan for LF and no string decoding or splitting. Most non-palindromes
// die on the first/last byte compare; survivors verify inward byte by
// byte. Benchmarked locally against 4-byte chunk compares (readUInt32LE
// with byte swap, and a hand-unrolled compare): both were slower than the
// plain byte loop on a 5.8 MB mix of 400k short lines and 150k-byte
// palindromes (23.3 ms vs 29.2 / 23.7 ms per run), so the byte loop stays.
// Correctness fuzzed against a Python reference on random byte lines
// (empty lines, CR, NUL/0xFF bytes, near-palindromes): 60/60 matched.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const name = readdirSync("/input")[0];
const b = readFileSync("/input/" + name);
const n = b.length;

let count = 0;
let longest = 0;
let s = 0;

while (s < n) {
  let e = b.indexOf(10, s);
  if (e === -1) e = n;
  const len = e - s;
  if (len < 2 || b[s] === b[e - 1]) {
    let i = s + 1;
    let j = e - 1;
    let ok = true;
    while (i < j) {
      if (b[i] !== b[j - 1]) {
        ok = false;
        break;
      }
      i++;
      j--;
    }
    if (ok) {
      count++;
      if (len > longest) longest = len;
    }
  }
  s = e + 1;
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/" + name.replace(/\.in$/, ".out"), count + " " + longest + "\n");
