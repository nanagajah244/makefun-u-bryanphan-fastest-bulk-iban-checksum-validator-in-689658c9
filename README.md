# Fastest Bulk IBAN Checksum Validator in Node

[![Competition](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![Rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/nanagajah244/makefun-u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![Reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/nanagajah244/makefun-u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Validates bulk IBAN candidates with the ISO 13616 mod-97 checksum, built for
least CPU time in Node.js 22. `main.ts` reads the only file in `/input`
(`/input/<id>.in`) and writes one `CC VALID` / `CC INVALID` (or `XX INVALID`)
answer per input line to `/output/<id>.out`.

How it stays fast:

- A single pass over the raw input `Buffer` — spaces are skipped and `a-z`
  is upper-cased inline, with no regex, no `BigInt`, and no per-line string
  allocations.
- The mod-97 remainder is carried as a running number (letters contribute
  two digits, 10–35) and reduced only when it passes 20,000,000, keeping it
  a V8 Smi so no heap numbers are allocated. The first four characters are
  folded in at end-of-line, which is exactly the move-first-4-to-the-end
  rearrangement.
- A line known to be invalid early (fewer than two leading ASCII letters, a
  broken pattern, or length over 34) is skipped to its LF with a native
  `Buffer.indexOf` memchr.
- Answers are written byte-by-byte into one preallocated output buffer and
  flushed with a single write.

Run it the way the grader does:

```sh
node main.ts
```

Built for the make.fun bounty
[Fastest Bulk IBAN Checksum Validator in Node](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9).
Join make.fun with my referral: https://make.fun/r/71apvwr5

## License

MIT — see [LICENSE](LICENSE).
