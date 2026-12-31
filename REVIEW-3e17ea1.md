# Review of commit 3e17ea188d1f4817f30cf630e779e12d9bbab548 (branch lane/rv-supply-walletradar-frontend-src-lib-card-finder-ts-20261230-2-swarm)

Diff: frontend/src/lib/card-finder.ts line 30 swaps `if (!trimmed) return fallback;` for a decimal-only regex `/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i` before `Number(trimmed)`; tests/card-finder.test.ts adds one expect line (`spend=0x10&foreign=0b101` -> defaults) to the existing fallback test.

Bug on base, shown by the new test on base code (command `./node_modules/.bin/vitest run tests/card-finder.test.ts` with `git checkout HEAD~1 -- frontend/src/lib/card-finder.ts`, lib only): FAIL at tests/card-finder.test.ts:115, Received `monthlySpend: 16, foreignSharePct: 5` instead of defaults 1000/20 — `Number('0x10')===16`, `Number('0b101')===5` were silently accepted inside bounds. So the fix's claim is real; no drop needed.

Fixed code, whole files run:
- `./node_modules/.bin/vitest run tests/card-finder.test.ts` -> Test Files 1 passed, Tests 8 passed (8). PASS shown by "falls back to defaults for missing or invalid finder params" (tests/card-finder.test.ts:112-123): hex/binary rejected -> DEFAULT_CARD_FINDER_INPUT. NOT covered by it: octal `0o17`, legacy-octal-looking `0777`, unicode digits, exponent `1e5` acceptance, `5.`/`.5` acceptance — none asserted; probed manually with `bun -e` regex vs Number: `0o17` regex false (Number 15, correctly rejected), unicode digits NaN both ways, `5.`/`.5`/`+.5`/`1E5` still accepted (decimal, intended).
- `./node_modules/.bin/vitest run tests/card-finder-input.test.tsx` -> 1 passed (1) (CardFinder component consuming parseCardFinderParams; first run failed only because frontend/node_modules was absent -> `bun install` in frontend, then passed). NOT covered: no hex/bin URL case in that file.
- Old test file on fixed lib (`git checkout HEAD~1 -- tests/card-finder.test.ts`): 8 passed -> no regression on previously accepted decimals (`region=eu&spend=Infinity&foreign=20.5`, `spend=0&foreign=100` still parse).
- `cd frontend && bun run type-check` (tsgo --noEmit) clean; `bun run lint` clean.

Not run: full suite `boxrun . 'uv run --frozen python -m pytest tests -q -n 8 ...'` (host rule, Python suite unrelated to a TS lib change); frontend `bun run build` not run.

Addresses/hosts/users/key files added by the diff: none (regex plus one expect line; no URLs, no credentials).

Fixes needed: none — logic matches the claim, no data loss, no leaks, old rows/columns untouched.
