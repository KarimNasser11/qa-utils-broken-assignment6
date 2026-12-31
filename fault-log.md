# Fault log

Each fault was seeded alone into the fixed code. The expected failing test was written down before the run, the full
suite was run with `npx vitest run`, and the file was reverted with `git restore` before the next fault.
Rows 1 to 3 put the original bugs back. Rows 4 to 8 are extra faults.

| # | Seeded fault | Test expected to fail (predicted before the run) | Test that actually failed | Result |
| --- | --- | --- | --- | --- |
| 1 | Original R1 bug, `src/coupons.ts`: `COUPONS[code]` and no check for an unknown code | All 6 tests in `coupons.regression.test.ts` | The same 6, for example "a lowercase code gives the same discount as the uppercase code": `Cannot read properties of undefined (reading 'kind')` | Killed |
| 2 | Original R2 bug, `src/bulk.ts`: `quantity >= 10` changed to `quantity > 10` | "an order line with quantity 10 gets a 5 percent discount" | The same test: expected 5, received 0 | Killed |
| 3 | Original R3 bug, `src/prices.ts`: `await` removed before `fetchPrice(productId)` | "the label of product P-100 is exactly EGP 1299", the same for P-200, and "an unknown product rejects instead of showing a label" | The same 3: received `EGP [object Promise]` | Killed |
| 4 | Changed boundary, `src/bulk.ts`: `quantity >= 50` changed to `quantity > 50` | "an order line with quantity 50 gets a 10 percent discount" | The same test: expected 10, received 5 | Killed |
| 5 | Weakened validation, `src/bulk.ts`: `quantity < 1` changed to `quantity < 0` | "a quantity of 0 is rejected with a RangeError" | The same test: expected function to throw an error, but it didn't | Killed |
| 6 | `.trim()` removed from the coupon lookup, `src/coupons.ts` | "a code with surrounding spaces gives the same discount as the clean code" and "a mixed-case code with surrounding spaces takes the fixed amount off" | The same 2: unknown coupon code error thrown | Killed |
| 7 | Received code left out of the error message, `src/coupons.ts` | "an unknown code throws an Error that says what happened, what was expected and what was received" and "an unknown code is reported exactly as the customer typed it" | The same 2: message did not match | Killed |
| 8 | Changed number, `src/coupons.ts`: `SAVE20` value 20 changed to 25 | Starter test "SAVE20 takes 20 percent off 1000" | The same test: expected 800, received 750 | Killed |

No fault survived, so no test had to be strengthened.

**Mutation score: 8/8 (100%)**

After the last revert, `git status` and `git diff` were clean and the full suite passed (26 of 26).

## Limits of this evidence

- 100% means these 8 chosen faults were caught, not that the library has no other defects.
- Row 8 was caught by a starter test, not by a new one.
- Behaviour that `REQUIREMENTS.md` does not define was not seeded or tested, for example a `NaN` or fractional quantity
  and a negative order total.
- `fetchPrice` is an in-memory stand-in, so timeouts and network failures of a real price service are not covered.
