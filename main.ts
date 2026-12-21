import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

// Fastest Bulk IBAN Checksum Validator.
// One pass over the raw input Buffer: spaces skipped, a-z upper-cased inline,
// ISO 13616 mod-97 carried as a running remainder (no regex, no BigInt,
// no per-line string allocations). The first four characters are folded in
// at end-of-line, which is exactly the move-first-4-to-the-end rearrangement.
// Once a line is known invalid (XX head, broken pattern, length over 34),
// the rest of it is skipped with a native memchr for the LF.

const argv = process.argv;
let inPath;
let outPath;
if (argv.length > 3) {
  // Local testing only; graded runs pass no arguments.
  inPath = argv[2];
  outPath = argv[3];
} else {
  const name = readdirSync('/input')[0];
  inPath = '/input/' + name;
  outPath = '/output/' + name.slice(0, -3) + '.out';
}

const buf = readFileSync(inPath);
const n = buf.length;
let out = Buffer.allocUnsafe(n > 1024 ? n : 1024);
let o = 0;

let pos = 0; // non-space characters seen on this line
let cc0 = 88; // 'X'
let cc1 = 88;
let bad = false; // line already known invalid
let rem = 0; // running value of characters from position 4 on (reduced mod 97)
let head = 0; // first four characters as a 6-digit number (LLdd)

for (let i = 0; i < n; i++) {
  const b = buf[i];
  if (b === 32) continue; // space
  if (b === 10) {
    // End of line: emit the answer.
    if (o + 11 > out.length) {
      const bigger = Buffer.allocUnsafe(out.length * 2);
      out.copy(bigger, 0, 0, o);
      out = bigger;
    }
    if (pos < 2) {
      cc0 = 88;
      cc1 = 88;
    }
    out[o++] = cc0;
    out[o++] = cc1;
    out[o++] = 32;
    // pos > 34 already set bad when the 35th character was seen.
    if (!bad && pos >= 15 && ((rem % 97) * 1000000 + head) % 97 === 1) {
      out[o++] = 86; // V
      out[o++] = 65; // A
      out[o++] = 76; // L
      out[o++] = 73; // I
      out[o++] = 68; // D
    } else {
      out[o++] = 73; // I
      out[o++] = 78; // N
      out[o++] = 86; // V
      out[o++] = 65; // A
      out[o++] = 76; // L
      out[o++] = 73; // I
      out[o++] = 68; // D
    }
    out[o++] = 10;
    pos = 0;
    cc0 = 88;
    cc1 = 88;
    bad = false;
    rem = 0;
    head = 0;
    continue;
  }
  if (pos >= 4) {
    const d = b - 48;
    if (d >= 0 && d <= 9) {
      rem = rem * 10 + d;
    } else {
      const u = b >= 97 && b <= 122 ? b - 32 : b; // a-z -> A-Z ('{' excluded)
      const v = u - 55; // A-Z -> 10..35 ('[' gives 36, excluded)
      if (v >= 10 && v <= 35) {
        rem = rem * 100 + v;
      } else {
        bad = true;
        i = buf.indexOf(10, i) - 1;
        continue;
      }
    }
    // Keep rem a V8 Smi: rem * 100 must stay under 2^31.
    if (rem > 20000000) rem %= 97;
    if (++pos > 34) {
      bad = true;
      i = buf.indexOf(10, i) - 1;
    }
    continue;
  }
  // Head: positions 0..3.
  const u = b >= 97 && b <= 122 ? b - 32 : b;
  if (pos < 2) {
    const v = u - 55;
    if (v >= 10 && v <= 35) {
      if (pos === 0) cc0 = u;
      else cc1 = u;
      head = head * 100 + v;
      pos++;
    } else {
      bad = true;
      cc0 = 88;
      cc1 = 88;
      pos = 2; // keep CC as XX at emit
      i = buf.indexOf(10, i) - 1;
    }
  } else {
    const d = b - 48;
    if (d >= 0 && d <= 9) {
      head = head * 10 + d;
      pos++;
    } else {
      bad = true;
      i = buf.indexOf(10, i) - 1;
    }
  }
}

writeFileSync(outPath, out.subarray(0, o));
