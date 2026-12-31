# Debug notes

Expected results come from `REQUIREMENTS.md`, not from the code.
Line numbers refer to the baseline commit, before any fix. On that commit `npm test` was green (8 passed)
while `npm run demo` showed all three defects, so the green run did not prove the library correct.

## Defect 1 (R1): checkout crashes for some coupon inputs

- **Symptom:** `npm run demo` stops with a crash at its last line, `applyCoupon(1000, 'save10')`.
- **Expected versus actual:**

  | Call | Expected (R1) | Actual |
  | --- | --- | --- |
  | `applyCoupon(1000, 'save10')` | `900` | crash |
  | `applyCoupon(1000, ' SAVE10 ')` | `900` | crash |
  | `applyCoupon(1000, 'SAVE99')` | an `Error` that names the problem, the valid codes and `SAVE99` | crash with an unrelated message |

- **Error type and message:** `TypeError: Cannot read properties of undefined (reading 'kind')`
- **First stack-trace frame in our code:** `applyCoupon`, `src/coupons.ts` line 15 (`15:14`), called from
  `src/demo.ts` line 14 (`14:45`).
- **How the cause was confirmed (VS Code debugger):** breakpoint on `src/coupons.ts` line 15, then
  `src/demo.ts` started under the VS Code debugger. In the **Variables** panel:
  - first stop: `code = 'SAVE10'`, `coupon = {kind: 'percent', value: 10}`, as expected;
  - after Continue, second stop: `code = 'save10'`, `coupon = undefined`.

  The Call Stack panel showed the caller was `src/demo.ts` line 14. Only the letter case of `code` differs between the
  two stops, so the lookup on line 14 is the cause and line 15 is only where it shows.
  Screenshot: `evidence/debugger-coupon-undefined.png`.
- **Root cause:** line 14 looks up `COUPONS[code]` with the raw input. The keys are uppercase without spaces, so any
  other spelling gives `undefined`. Nothing checks for `undefined` before `coupon.kind` is read. The type
  `Record<string, Coupon>` hides this, because TypeScript assumes every string key exists.
- **Fix:** look up `code.trim().toUpperCase()`, and throw an `Error` when no coupon is found. The message says what
  happened, what was expected and what was received, using the original `code`:
  `applyCoupon failed: unknown coupon code, expected one of SAVE10, SAVE20, WELCOME50 but received 'SAVE99'`

## Defect 2 (R2): exactly 10 items get no bulk discount

- **Symptom:** `npm run demo` prints `Bulk discount for 10 items: 0 %`. There is no error.
- **Expected versus actual:** R2 says "10 to 49 items: 5" with both ends included, so `bulkDiscountPercent(10)` should
  be `5`. Actual: `0`.
- **Wrong output:** `0` instead of `5`. No crash, so there is no stack trace.
- **How the cause was confirmed:** the boundary table was run against the baseline code. Quantities 1, 9, 11, 49, 50
  and 51 were correct and only 10 was wrong (Expected 5, Received 0). One wrong value exactly on a boundary points to
  the comparison operator, not to the percentages.
- **Root cause:** `src/bulk.ts` line 10 uses `quantity > 10`, which leaves out 10 itself (off-by-one boundary).
- **Fix:** `quantity >= 10`.

## Defect 3 (R3): the product price label looks wrong

- **Symptom:** `npm run demo` prints `Price label for P-100: EGP [object Promise]`. There is no error.
- **Expected versus actual:** R3 gives `'EGP 1299'` for `P-100`. Actual: `'EGP [object Promise]'`.
- **Wrong output:** `[object Promise]` in place of the number. No crash, so there is no stack trace.
- **How the cause was confirmed (VS Code debugger):** breakpoint on `src/prices.ts` line 24. The **Variables** panel
  showed `productId = 'P-100'` and `price = Promise` with `[[PromiseState]] = 'pending'`. `price` should have been the
  number 1299. Screenshot: `evidence/debugger-price-promise.png`.
- **Root cause:** `src/prices.ts` line 23 calls `fetchPrice(productId)` without `await`, so `price` holds the Promise
  and the template string turns it into `[object Promise]`. The starter test checks only that the label starts with
  `EGP `, which is also true for the wrong label.
- **Fix:** `const price = await fetchPrice(productId);`. An unknown product now also rejects with fetchPrice's own
  error instead of showing a label.
