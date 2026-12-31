import { describe, test, expect } from 'vitest';
import { bulkDiscountPercent } from '../src/bulk';

describe('bulkDiscountPercent range boundaries (R2)', () => {
  test.each([
    [1, 0],
    [9, 0],
    [10, 5],
    [11, 5],
    [49, 5],
    [50, 10],
    [51, 10],
  ])('an order line with quantity %i gets a %i percent discount', (quantity, expected) => {
    expect(bulkDiscountPercent(quantity)).toBe(expected);
  });

  test.each([[0], [-1]])('a quantity of %i is rejected with a RangeError', (quantity) => {
    expect(() => bulkDiscountPercent(quantity)).toThrow(RangeError);
  });
});
