import { describe, test, expect } from 'vitest';
import { getPriceLabel } from '../src/prices';

describe('getPriceLabel text (R3)', () => {
  test.each([
    ['P-100', 'EGP 1299'],
    ['P-200', 'EGP 450'],
  ])('the label of product %s is exactly %s', async (productId, expected) => {
    const label = await getPriceLabel(productId);
    expect(label).toBe(expected);
  });

  test('an unknown product rejects instead of showing a label', async () => {
    await expect(() => getPriceLabel('P-999')).rejects.toThrow('Unknown product P-999');
  });
});
