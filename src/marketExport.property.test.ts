import assert from 'node:assert/strict';
import test from 'node:test';
import * as fc from 'fast-check';
import { DISTRICTS, type QuarterlyMarketRecord } from './models';
import { csvCell, csvRow } from './utils/csv';
import { latestMarketRows, marketSummary } from './utils/quarterlyMarket';

const options = { seed: 20261220, numRuns: 150 };
const text = fc
  .array(fc.constantFrom('臺', '北', 'a', '1', '😀', '"', ',', ' ', '\n', '\r', '\t', '\0', '＝', '+'), {
    maxLength: 30,
  })
  .map((chars) => chars.join(''));

// Decode one fully quoted CSV row, including embedded CR/LF and doubled quotes.
function decode(row: string) {
  const fields: string[] = [];
  let offset = 0;
  do {
    assert.equal(row[offset++], '"');
    let field = '';
    while (true) {
      assert.ok(offset < row.length, 'Unterminated CSV field');
      const char = row[offset++];
      if (char !== '"') {
        field += char;
        continue;
      }
      if (row[offset] !== '"') break;
      field += '"';
      offset++;
    }
    fields.push(field);
    if (offset === row.length) break;
    assert.equal(row[offset++], ',');
    assert.ok(offset < row.length, 'Trailing CSV delimiter');
  } while (offset < row.length);
  return fields;
}
test('CSV round trips quoted multilingual fields, numbers and blanks in source order', async () => {
  await fc.assert(
    fc.property(
      fc.array(
        fc.oneof(
          text.map((s) => '區' + s),
          fc.integer(),
          fc.constant(null),
          fc.constant(undefined),
        ),
        { minLength: 1, maxLength: 12 },
      ),
      (values) => {
        assert.deepEqual(
          decode(csvRow(values)),
          values.map((v) => String(v ?? '')),
        );
      },
    ),
    options,
  );
});
test('CSV neutralizes formula prefixes behind controls without changing typed negative numbers', async () => {
  const padding = fc
    .array(fc.constantFrom(' ', '\u3000', '\u0000', '\u001f', '\u00a0'), { maxLength: 6 })
    .map((chars) => chars.join(''));
  await fc.assert(
    fc.property(padding, text, fc.integer({ min: -100000, max: -1 }), (prefix, suffix, n) => {
      for (const marker of '=+-@＝＋－＠\t\r\n') {
        const source = prefix + marker + suffix;
        assert.deepEqual(decode(csvCell(source)), ["'" + source]);
      }
      assert.deepEqual(decode(csvRow([n, String(n)])), [String(n), "'" + n]);
    }),
    options,
  );
});

const count = fc.option(fc.nat(10000), { nil: undefined });
const quarter = fc.record({
  year: fc.integer({ min: 2022, max: 2026 }),
  quarter: fc.integer({ min: 1, max: 4 }),
  district: fc.constantFrom(...DISTRICTS),
  totalSaleCaseCount: count,
  residentialZoneCaseCount: count,
  commercialZoneCaseCount: count,
  industrialZoneCaseCount: count,
});
// Compare the label-based implementation with numeric calendar order.
test('quarterly aggregation ignores undated rows and preserves ties, missing counts and input order', async () => {
  await fc.assert(
    fc.property(fc.array(quarter, { maxLength: 35 }), (rows) => {
      const input: QuarterlyMarketRecord[] = rows.map((r, i) => ({
        ...r,
        id: String(i),
        source: 'fixture',
        quarterLabel: r.year + '-Q' + r.quarter,
      }));
      input.push({ district: '大安區', id: 'unknown', source: 'fixture', totalSaleCaseCount: 999999 });
      const original = structuredClone(input);
      const periods = rows.map((r) => r.year * 4 + r.quarter);
      const last = Math.max(...periods);
      const expected = rows.filter((_, i) => periods[i] === last);
      const latest = latestMarketRows(input);
      assert.deepEqual(
        latest,
        original.filter((_, i) => periods[i] === last),
      );
      const summary = marketSummary(input);
      assert.equal(summary.latestQuarter, latest[0]?.quarterLabel);
      for (const key of [
        'totalSaleCaseCount',
        'residentialZoneCaseCount',
        'commercialZoneCaseCount',
        'industrialZoneCaseCount',
      ] as const) {
        let sum = 0;
        for (const row of expected) if (row[key] !== undefined) sum += row[key];
        assert.equal(summary[key], sum);
      }
      const highest = Math.max(...expected.map((r) => r.totalSaleCaseCount ?? 0));
      assert.equal(summary.topDistrict, expected.find((r) => (r.totalSaleCaseCount ?? 0) === highest)?.district);
      assert.deepEqual(marketSummary(latest), summary);
      assert.deepEqual(input, original);
    }),
    options,
  );
});
test('only canonical quarter labels participate and the first tied district wins', () => {
  const records = [
    '2025-Q4',
    '2026-Q1',
    '2026-Q1',
    '2026-Q5',
    '2026-Q0',
    '9999-Q11',
    'x2027-Q1',
    '2027-Q1x',
    '',
    '2027-q1',
    '2027-Q',
  ].map((quarterLabel, i) => ({
    id: String(i),
    district: DISTRICTS[i],
    source: 'fixture',
    quarterLabel,
    totalSaleCaseCount: 5,
  }));
  assert.deepEqual(latestMarketRows(records), records.slice(1, 3));
  assert.equal(marketSummary(records).topDistrict, records[1].district);
  assert.deepEqual(latestMarketRows([]), []);
  assert.deepEqual(latestMarketRows(records.slice(3)), []);
});
