import assert from 'node:assert/strict';
import test from 'node:test';
import * as fc from 'fast-check';
import { parseRocDate } from './convertBuildingUsePermits.ts';

test('ROC permit dates round trip valid calendar days and flag impossible dates without rollover', async () => {
  // Independent Gregorian oracle, including century years 2000 and 2100.
  const year = fc.oneof(fc.constantFrom(89, 113, 114, 189), fc.integer({ min: 1, max: 999 }));
  const month = fc.oneof(fc.constant(2), fc.integer({ min: 0, max: 13 }));
  const day = fc.oneof(fc.constantFrom(0, 28, 29, 30, 31, 32), fc.integer({ min: 1, max: 31 }));
  await fc.assert(
    fc.property(year, month, day, (roc, m, d) => {
      const y = roc + 1911;
      const leap = y % 400 === 0 || (y % 4 === 0 && y % 100 !== 0);
      const days = [0, 31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
      const mm = String(m).padStart(2, '0'),
        dd = String(d).padStart(2, '0');
      const raw = String(roc).padStart(3, '0') + mm + dd;
      const result = parseRocDate(' ' + raw + ' ');
      assert.equal(result.raw, raw);
      if (d >= 1 && d <= days[m]) {
        assert.equal(result.isoDate, y + '-' + mm + '-' + dd);
        assert.equal(result.warning, undefined);
      } else {
        assert.equal(result.isoDate, undefined);
        assert.ok(result.warning);
      }
    }),
    {
      seed: 20261220,
      numRuns: 500,
      examples: [
        [89, 2, 29],
        [189, 2, 29],
        [114, 4, 31],
      ],
    },
  );
});
