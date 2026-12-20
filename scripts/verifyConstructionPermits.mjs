/** Exercise the built construction-permit view; never acquire official data. */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const output = resolve('.cache/construction-permits-browser');
const url = 'http://127.0.0.1:4293/taipei-real-estate-dashboard/';
const records = JSON.parse(await readFile('public/data/construction-permits/records.json', 'utf8'));
const metadata = JSON.parse(await readFile('public/data/construction-permits/metadata.json', 'utf8'));
const overview = JSON.parse(await readFile('public/data/real-price-summary.json', 'utf8'));
const indexCases = [
  {
    zh: '房價月指數',
    en: 'Monthly Price',
    period: '2026-08',
    value: overview.residentialPriceMonthlyIndex.citywideMonthlyIndex,
  },
  {
    zh: '房價季指數',
    en: 'Quarterly Price',
    period: '2026-Q2',
    value: overview.residentialPriceQuarterlyIndex.citywideQuarterlyIndex,
  },
  { zh: '住宅租金', en: 'Residential Rent', period: '2026-Q2', value: overview.residentialRentIndex.citywideRentIndex },
  {
    zh: '商辦租金',
    en: 'Office Rent',
    period: '2026Q2',
    value: overview.commercialOfficeRentIndex.citywideQuarterlyIndex,
  },
];
for (const file of ['records', 'metadata', 'summary']) {
  assert.equal(
    await readFile(`dist/data/construction-permits/${file}.json`, 'utf8'),
    await readFile(`public/data/construction-permits/${file}.json`, 'utf8'),
  );
}
await mkdir(output, { recursive: true });
const server = spawn(
  process.execPath,
  [
    resolve(dirname(require.resolve('vite/package.json')), 'bin/vite.js'),
    'preview',
    '--host',
    '127.0.0.1',
    '--port',
    '4293',
    '--strictPort',
  ],
  { stdio: 'ignore', windowsHide: true },
);
const checks = [],
  pageErrors = [];
let browser;
async function check(name, action) {
  try {
    await action();
    checks.push({ name, pass: true });
  } catch (error) {
    checks.push({ name, pass: false, error: String(error) });
    throw error;
  }
}
async function navigate(page, language, label) {
  await page.getByRole('button', { name: language === 'en' ? 'Explore Data' : '探索資料', exact: true }).click();
  await page.locator('.explore-controls input').fill(label);
  const destination = page.locator('.explore-result-group').getByRole('button', { name: label, exact: true });
  await destination.focus();
  await page.keyboard.press('Enter');
}
async function count(panel, expected) {
  await panel
    .locator('.metric strong')
    .first()
    .filter({ hasText: new RegExp(`^${expected}$`) })
    .waitFor();
}
async function noOverflow(page) {
  assert.ok(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    'No whole-page overflow',
  );
}
try {
  let ready = false;
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(url)).ok) {
        ready = true;
        break;
      }
    } catch {}
    await new Promise((done) => setTimeout(done, 100));
  }
  assert.ok(ready, 'Production preview ready');
  browser = await chromium.launch();
  for (const language of ['en', 'zh'])
    for (const width of [320, 390, 1440]) {
      const context = await browser.newContext({
        viewport: { width, height: 1000 },
        reducedMotion: 'reduce',
        serviceWorkers: 'block',
        acceptDownloads: true,
      });
      const page = await context.newPage();
      page.on('pageerror', (error) => pageErrors.push(String(error)));
      page.setDefaultTimeout(10000);
      let recordRequests = 0;
      page.on('request', (request) => {
        if (request.url().endsWith('/construction-permits/records.json')) recordRequests++;
      });
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: language === 'en' ? 'EN' : '中', exact: true }).click();
      const prefix = `${language}/${width}`;
      await check(`${prefix}/deferred-records`, async () => assert.equal(recordRequests, 0));
      await navigate(page, language, language === 'en' ? 'Construction Permits' : '建造執照');
      const panel = page.locator('.construction-permits');
      await check(`${prefix}/source-coverage-and-count`, async () => {
        await count(panel, records.length);
        assert.ok(recordRequests > 0);
        assert.ok((await panel.innerText()).includes(metadata.coverageEnd));
        await panel.locator('svg.recharts-surface').first().waitFor();
        assert.equal(await panel.locator('svg.recharts-surface').count(), 2);
        await noOverflow(page);
      });
      const district = panel.getByLabel(language === 'en' ? 'District' : '行政區', { exact: true });
      const month = panel.getByLabel(language === 'en' ? 'Issue month' : '發照月份', { exact: true });
      const type = panel.getByLabel(language === 'en' ? 'Construction type' : '建造類別', { exact: true });
      const search = panel.getByLabel(language === 'en' ? 'Keyword' : '關鍵字', { exact: true });
      const clear = panel.getByRole('button', { name: language === 'en' ? 'Clear filters' : '清除篩選', exact: true });
      await check(`${prefix}/control-targets`, async () => {
        for (const control of [district, month, type, search, clear]) {
          const box = await control.boundingBox();
          assert.ok(box && box.height >= 44 && box.width >= 44);
        }
      });
      await check(`${prefix}/combined-filter-scope`, async () => {
        await district.selectOption('士林區');
        await count(panel, records.filter((r) => r.district === '士林區').length);
        await month.selectOption('2026-10');
        await count(panel, records.filter((r) => r.district === '士林區' && r.issueDate.startsWith('2026-10')).length);
        await clear.click();
        await type.selectOption('新建');
        await count(panel, records.filter((r) => r.constructionTypeRaw === '新建').length);
        await clear.click();
      });
      await check(`${prefix}/pagination`, async () => {
        const firstRow = panel.locator('.table-wrap tbody tr').first();
        const first = await firstRow.innerText();
        assert.equal(await panel.locator('.table-wrap tbody tr').count(), 15);
        await panel.getByRole('button', { name: language === 'en' ? 'Next' : '下一頁', exact: true }).click();
        assert.notEqual(await firstRow.innerText(), first);
        await panel.getByRole('button', { name: language === 'en' ? 'Previous' : '上一頁', exact: true }).click();
        assert.equal(await firstRow.innerText(), first);
      });
      await check(`${prefix}/empty-and-clear`, async () => {
        await search.fill('no-permit-matches-979797');
        await count(panel, 0);
        assert.equal(await panel.locator('tbody tr details').count(), 0);
        await noOverflow(page);
        await clear.click();
        await count(panel, records.length);
      });
      await check(`${prefix}/raw-details-and-filtered-csv`, async () => {
        const row = records[0];
        await search.fill(row.permitNumber);
        await count(panel, 1);
        const detail = panel.locator('tbody details summary').first();
        await detail.focus();
        await page.keyboard.press('Enter');
        assert.equal(await panel.locator('tbody details[open]').count(), 1);
        assert.ok((await panel.locator('tbody details').innerText()).includes(row.issueDateRaw));
        const downloadEvent = page.waitForEvent('download');
        await panel.getByRole('button', { name: /Export CSV|匯出.*CSV/ }).click();
        const download = await downloadEvent;
        const csv = await readFile(await download.path(), 'utf8');
        assert.ok(csv.includes(row.permitNumber));
        assert.ok(!csv.includes(records[1].permitNumber));
        await noOverflow(page);
        await clear.click();
      });
      await page.evaluate(() => {
        window.scrollTo({ top: 0, behavior: 'instant' });
        document.querySelector('.construction-permits .table-wrap').scrollLeft = 0;
      });
      await page.waitForFunction(() => window.scrollY === 0);
      await page.screenshot({ path: resolve(output, `${language}-${width}.png`), fullPage: true });
      await check(`${prefix}/coverage-status`, async () => {
        await navigate(page, language, language === 'en' ? 'Data Status & Coverage' : '資料狀態與更新');
        const row = page
          .locator('.data-freshness tbody tr')
          .filter({ hasText: language === 'en' ? 'Construction permits (2026)' : '建造執照（2026年）' });
        await row.getByText(metadata.coverageEnd, { exact: true }).waitFor();
        assert.ok((await row.innerText()).includes(metadata.resourceUpdatedAt));
      });
      await check(`${prefix}/failure-and-retry`, async () => {
        await context.route('**/construction-permits/records.json', (route) =>
          route.fulfill({ status: 503, body: 'unavailable' }),
        );
        await navigate(page, language, language === 'en' ? 'Construction Permits' : '建造執照');
        await panel.getByRole('alert').waitFor();
        await context.unroute('**/construction-permits/records.json');
        await panel.getByRole('button', { name: language === 'en' ? 'Retry' : '重試', exact: true }).click();
        await count(panel, records.length);
      });
      for (const item of indexCases)
        await check(`${prefix}/refreshed-${item.en}`, async () => {
          await navigate(page, language, item[language]);
          const period = language === 'zh' && item.en === 'Quarterly Price' ? '2026 年第 2 季' : item.period;
          await page
            .locator('main dl.metric-strip dd')
            .filter({ hasText: new RegExp(`^${period}$`) })
            .waitFor();
          const metrics = await page.locator('main dl.metric-strip dd').allTextContents();
          assert.ok(metrics.includes(item.value.toFixed(2)), `${item.en} latest index matches overview`);
          await noOverflow(page);
        });
      await context.close();
    }
  for (const language of ['en', 'zh']) {
    await check(`${language}/isolated-view-loading-and-retry`, async () => {
      const context = await browser.newContext({ serviceWorkers: 'block' });
      try {
        const page = await context.newPage();
        page.setDefaultTimeout(10000);
        page.on('pageerror', (error) => pageErrors.push(String(error)));
        const requests = [];
        page.on('request', (request) => {
          const path = new URL(request.url()).pathname;
          if (path.includes('/data/') && path.endsWith('.json')) requests.push(path.split('/data/')[1]);
        });
        const monthly = 'residential-price-monthly-index-records.json';
        await page.route('**/' + monthly, (route) => route.fulfill({ json: { wrongShape: true } }), { times: 1 });
        await page.goto(url);
        await page.locator('.overview-panel').first().waitFor();
        assert.deepEqual(requests, ['real-price-summary.json']);
        if (language === 'en') await page.getByRole('button', { name: 'EN', exact: true }).click();
        await navigate(page, language, indexCases[0][language]);
        await page.locator('main [role="alert"]').waitFor();
        await page.getByRole('button', { name: language === 'en' ? 'Retry' : '重試', exact: true }).click();
        await page.locator('main dl.metric-strip dd').filter({ hasText: indexCases[0].period }).first().waitFor();
        assert.equal(requests.filter((path) => path === monthly).length, 2);
        await page.route('**/real-price-summary.json', (route) => route.fulfill({ status: 503, body: 'unavailable' }));
        await navigate(page, language, language === 'en' ? 'Market Overview' : '市場總覽');
        await page.locator('main [role="alert"]').waitFor();
        await navigate(page, language, indexCases[3][language]);
        await page.locator('main dl.metric-strip dd').filter({ hasText: indexCases[3].period }).first().waitFor();
        assert.equal(await page.locator('main [role="alert"]').count(), 0);
      } finally {
        await context.close();
      }
    });
    await check(`${language}/use-permit-retry-and-out-of-order-responses`, async () => {
      const context = await browser.newContext({ serviceWorkers: 'block' });
      const page = await context.newPage();
      page.on('pageerror', (error) => pageErrors.push(String(error)));
      page.setDefaultTimeout(12000);
      // Hold already downloaded responses even if the caller aborts. A stale
      // completion must never replace rows or open a detail in the new year.
      await page.addInitScript(() => {
        const original = window.fetch.bind(window);
        const failed = new Set();
        window.held = {};
        window.fetch = async (input, options) => {
          const path = String(input);
          if (!path.includes('/building-use-permits/')) return original(input, options);
          const kind = path.includes('/chunks/') ? 'rows' : path.includes('/details/') ? 'detail' : 'summary';
          if ((kind !== 'summary' || path.endsWith('/summary.json')) && !failed.has(kind)) {
            failed.add(kind);
            return new Response('Unavailable', { status: 503 });
          }
          if (!path.includes('/2025-') && kind !== 'detail') return original(input, options);
          if (kind === 'rows' && window.delayedRow) return original(input, options);
          if (kind === 'rows') window.delayedRow = true;
          const response = await original(input);
          const body = await response.json();
          return {
            ok: true,
            json: () =>
              new Promise((resolve) => {
                (window.held[kind] ??= []).push(() => resolve(body));
              }),
          };
        };
      });
      const retry = page.getByRole('alert').getByRole('button', {
        name: language === 'en' ? 'Retry' : '重試',
        exact: true,
      });
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: language === 'en' ? 'EN' : '中', exact: true }).click();
      await navigate(page, language, language === 'en' ? 'Use Permits' : '使用執照');
      await retry.click();
      const section = page
        .locator('section.analysis-list')
        .filter({ has: page.locator('select option[value="2025"]') });
      const year = section.locator('select').first();
      await year.waitFor();
      await retry.click();
      const cells = section.locator('tbody tr td:first-child');
      await cells.first().waitFor();
      const initial = await year.inputValue();
      assert.equal(await cells.first().innerText(), initial);
      await section.locator('tbody button').first().click();
      await retry.click();
      await page.waitForFunction(() => window.held.detail?.length);
      await year.selectOption('2025');
      await page.waitForFunction(() => window.held.rows?.length);
      assert.equal(await cells.count(), 0);
      await year.selectOption('2024');
      await cells.first().filter({ hasText: '2024' }).waitFor();
      await page.evaluate(async () => {
        for (const release of [...window.held.rows, ...window.held.detail]) release();
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      });
      assert.equal(await year.inputValue(), '2024');
      assert.deepEqual([...new Set(await cells.allTextContents())], ['2024']);
      assert.equal(await page.locator('dl.detail-list').count(), 0);
      assert.equal(await page.getByRole('alert').count(), 0);
      await context.close();
    });
  }
  await check('warm-construction-cache-offline', async () => {
    const context = await browser.newContext({ viewport: { width: 390, height: 1000 } });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await page.reload({ waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await navigate(page, 'en', 'Construction Permits');
    await count(page.locator('.construction-permits'), records.length);
    await context.setOffline(true);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await navigate(page, 'en', 'Construction Permits');
    await count(page.locator('.construction-permits'), records.length);
    await context.close();
  });
  assert.deepEqual(pageErrors, []);
} finally {
  await browser?.close();
  server.kill();
  await writeFile(resolve(output, 'report.json'), JSON.stringify({ checks, pageErrors }, null, 2));
}
console.log(`${checks.filter((c) => c.pass).length}/${checks.length} construction-permit browser checks passed.`);
