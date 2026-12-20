import assert from 'node:assert/strict';
import test from 'node:test';
import * as fc from 'fast-check';
import { filterRecords, sortDistricts } from './dashboard';
import { DISTRICTS } from './models';

const price = fc.integer({ min: 0, max: 1_000_000_000 });
const district = fc.constantFrom(...DISTRICTS);
const rows = fc.array(fc.record({ district, totalPriceNtd: fc.option(price, { nil: undefined }) }), { maxLength: 60 });
const options = { seed: 20261220, numRuns: 250 };

test('price bounds include endpoints, exclude missing prices and compose with district filters', async () => {
  await fc.assert(
    fc.property(rows, price, price, district, (input, a, b, target) => {
      const minPrice = Math.min(a, b),
        maxPrice = Math.max(a, b);
      const source = [
        ...input.map((row) => ({ ...row })),
        { district: target, totalPriceNtd: minPrice },
        { district: target, totalPriceNtd: maxPrice },
        { district: target, totalPriceNtd: undefined },
      ];
      const before = structuredClone(source);
      const expected = before.filter(
        (r) =>
          r.district === target &&
          r.totalPriceNtd !== undefined &&
          r.totalPriceNtd >= minPrice &&
          r.totalPriceNtd <= maxPrice,
      );
      const actual = filterRecords(source, { district: target, minPrice, maxPrice });
      assert.deepEqual(actual, expected);
      assert.deepEqual(filterRecords(filterRecords(source, { maxPrice }), { district: target, minPrice }), expected);
      assert.deepEqual(filterRecords(actual, { district: target, minPrice, maxPrice }), expected);
      assert.deepEqual(source, before);
    }),
    options,
  );
});

test('district sorting preserves every row and keeps equal and missing values stable in both directions', async () => {
  await fc.assert(
    fc.property(rows, (input) => {
      const source = input.map((r, id) => ({
        ...r,
        id,
        score: r.totalPriceNtd === undefined ? undefined : r.totalPriceNtd % 5,
      }));
      const before = structuredClone(source);
      for (const direction of ['asc', 'desc'] as const) {
        const sorted = sortDistricts(source, 'score', direction);
        const order = direction === 'asc' ? [0, 1, 2, 3, 4, undefined] : [4, 3, 2, 1, 0, undefined];
        assert.deepEqual(
          sorted,
          order.flatMap((score) => before.filter((r) => r.score === score)),
        );
        assert.deepEqual(source, before);
      }
    }),
    options,
  );
});
