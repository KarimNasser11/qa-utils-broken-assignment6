import { describe, test, expect } from 'vitest';
import { applyCoupon } from '../src/coupons';

describe('applyCoupon code matching and errors (R1)', () => {
  test('a lowercase code gives the same discount as the uppercase code', () => {
    expect(applyCoupon(1000, 'save10')).toBe(900);
  });

  test('a code with surrounding spaces gives the same discount as the clean code', () => {
    expect(applyCoupon(1000, ' SAVE10 ')).toBe(900);
  });

  test('a mixed-case code with surrounding spaces takes the fixed amount off', () => {
    expect(applyCoupon(200, ' Welcome50 ')).toBe(150);
  });

  test('an unknown code throws an Error that says what happened, what was expected and what was received', () => {
    expect(() => applyCoupon(1000, 'SAVE99')).toThrow(
      new Error(
        "applyCoupon failed: unknown coupon code, expected one of SAVE10, SAVE20, WELCOME50 but received 'SAVE99'",
      ),
    );
  });

  test('an unknown code is reported exactly as the customer typed it', () => {
    expect(() => applyCoupon(1000, ' save99 ')).toThrow("received ' save99 '");
  });

  test('an empty code is rejected as an unknown code', () => {
    expect(() => applyCoupon(1000, '')).toThrow(/unknown coupon code/);
  });
});
