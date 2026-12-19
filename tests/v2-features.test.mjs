import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import vm from 'node:vm';
import { apply } from '../lib/index.js';
import { computePortfolioSummary } from '../lib/analytics/engine.js';
import { importScreenshot } from '../lib/importers/screenshot.js';
import { importTabularBuffer, previewTabularBuffer } from '../lib/importers/tabular.js';

const TINY_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
const TINY_PNG_DATA_URL = `data:image/png;base64,${TINY_PNG_BASE64}`;

// Real GB18030-encoded bytes for:
// 成交日期,证券代码,证券名称,操作,成交数量,成交均价,成交金额,手续费\n2026-04-02,600519,贵州茅台,买入,100,1500,150000,15\n
const GB18030_CSV_BUF = Buffer.from(
  'b3c9bdbbc8d5c6da2cd6a4c8afb4fac2eb2cd6a4c8afc3fbb3c62cb2d9d7f72cb3c9bdbbcafdc1bf2cb3c9bdbbbef9bcdb2cb3c9bdbbbdf0b6ee2ccad6d0f8b7d10a323032362d30342d30322c3630303531392cb9f3d6ddc3a9cca82cc2f2c8eb2c3130302c313530302c3135303030302c31350a',
  'hex',
);

const OWNER_PEER = { authenticated: true, role: 'owner' };

function createMockCtx(connectionGate) {
  const registeredTools = new Map();
  const registeredCommands = new Map();
  const registeredRoutes = [];
  const promptSections = [];
  const disposers = [];

  const commandsService = {
    register(cmd) {
      registeredCommands.set(cmd.name ?? cmd.command ?? 'touguji', cmd);
    },
  };
  const webServerService = {
    register(route) {
      if (registeredRoutes.some((r) => r.path === route.path)) {
        throw new Error(`Duplicate route path registered: ${route.path}`);
      }
      registeredRoutes.push(route);
      return () => {};
    },
  };

  const ctx = {
    tools: {
      register(tool) {
        registeredTools.set(tool.name, tool);
        return () => registeredTools.delete(tool.name);
      },
    },
    systemPrompt: {
      section(sec) {
        promptSections.push(sec);
      },
    },
    get commands() {
      throw new Error('cannot get property "commands" without inject');
    },
    get webServer() {
      throw new Error('cannot get property "webServer" without inject');
    },
    get httpServer() {
      throw new Error('cannot get property "httpServer" without inject');
    },
    connection: connectionGate,
    get(serviceName) {
      if (serviceName === 'connection') return connectionGate;
      if (serviceName === 'webServer') return webServerService;
      if (serviceName === 'commands') return commandsService;
      return undefined;
    },
    inject(services, cb) {
      cb(ctx);
    },
    on(event, listener) {
      if (event === 'dispose') disposers.push(listener);
    },
  };

  return {
    ctx,
    registeredTools,
    registeredCommands,
    registeredRoutes,
    promptSections,
    dispose() {
      for (const fn of disposers) fn();
    },
  };
}

function createMockReqRes({ method = 'GET', url = '/', headers = {}, body = null }) {
  const req = new EventEmitter();
  req.method = method;
  req.url = url;
  req.headers = { host: '127.0.0.1:3000', ...headers };
  req.resume = () => {};

  const chunks = [];
  let statusCode = 200;
  let responseHeaders = {};
  const res = {
    writableEnded: false,
    headersSent: false,
    writeHead(status, hdrs = {}) {
      statusCode = status;
      responseHeaders = { ...responseHeaders, ...hdrs };
      res.headersSent = true;
    },
    setHeader(k, v) {
      responseHeaders[k.toLowerCase()] = v;
    },
    end(data) {
      if (data !== undefined && data !== null) {
        chunks.push(Buffer.isBuffer(data) ? data : Buffer.from(String(data)));
      }
      res.writableEnded = true;
    },
    getStatus() {
      return statusCode;
    },
    getHeaders() {
      return responseHeaders;
    },
    getText() {
      return Buffer.concat(chunks).toString('utf8');
    },
    getJson() {
      return JSON.parse(res.getText());
    },
  };

  const emitBody = () => {
    if (body !== null && body !== undefined) {
      const buf = Buffer.isBuffer(body)
        ? body
        : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body), 'utf8');
      req.emit('data', buf);
    }
    req.emit('end');
  };

  return { req, res, emitBody };
}

function matchRoute(routes, method, urlPath) {
  const pathname = urlPath.split('?')[0];
  return routes.find(
    (r) =>
      (!r.method || r.method.toUpperCase() === method.toUpperCase()) &&
      (r.kind === 'prefix' ? pathname.startsWith(r.path) : pathname === r.path),
  );
}

async function invokeRoute(routes, { method = 'GET', url, headers = {}, body = null, peer = OWNER_PEER }) {
  const route = matchRoute(routes, method, url);
  assert.ok(route, `Route not found: ${method} ${url}`);
  const { req, res, emitBody } = createMockReqRes({ method, url, headers, body });
  const promise = Promise.resolve(route.handler(req, res, peer));
  queueMicrotask(emitBody);
  await promise;
  return res;
}

describe('v0.2.0 regression suite', () => {
  let tmpDir;
  let mock;
  let db;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'touguji-v2-test-'));
    mock = createMockCtx(undefined);
    const res = apply(mock.ctx, { dataDir: tmpDir, enableQuoteSync: false });
    db = res.db;
  });

  afterEach(() => {
    try {
      mock?.dispose();
    } catch {
      // ignore
    }
    try {
      db?.close();
    } catch {
      // ignore
    }
    if (tmpDir && fs.existsSync(tmpDir)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  describe('1. GB18030 file_base64 via POST /plugins/dsh-touguji/import/tabular', () => {
    it('detects gb18030 in dry_run with zero DB writes, then imports accurately', async () => {
      const file_base64 = GB18030_CSV_BUF.toString('base64');

      // dry_run: true
      const dryRes = await invokeRoute(mock.registeredRoutes, {
        method: 'POST',
        url: '/plugins/dsh-touguji/import/tabular',
        headers: { 'content-type': 'application/json' },
        body: {
          file_base64,
          filename: 'broker_gb18030.csv',
          dry_run: true,
        },
      });
      assert.equal(dryRes.getStatus(), 200);
      const dryData = dryRes.getJson();
      assert.equal(dryData.detected_encoding, 'gb18030');
      assert.equal(dryData.would_insert, 1);
      assert.equal(dryData.would_skip, 0);
      assert.equal(dryData.preview_rows.length, 1);
      assert.equal(dryData.preview_rows[0].symbol, '600519');
      assert.equal(dryData.preview_rows[0].name, '贵州茅台');
      assert.equal(dryData.preview_rows[0].tx_date, '2026-04-02');
      assert.equal(dryData.preview_rows[0].tx_type, 'buy');
      assert.equal(dryData.preview_rows[0].quantity, 100);
      assert.equal(dryData.preview_rows[0].price, 1500);
      assert.equal(dryData.preview_rows[0].amount, 150000);
      assert.equal(dryData.preview_rows[0].fee, 15);

      // Verify zero DB writes during dry_run
      assert.equal(db.listTransactions().length, 0);
      assert.equal(db.listImportBatches().length, 0);

      // dry_run: false
      const impRes = await invokeRoute(mock.registeredRoutes, {
        method: 'POST',
        url: '/plugins/dsh-touguji/import/tabular',
        headers: { 'content-type': 'application/json' },
        body: {
          file_base64,
          filename: 'broker_gb18030.csv',
          dry_run: false,
          auto_sync_quotes: false,
        },
      });
      assert.equal(impRes.getStatus(), 200);
      const impData = impRes.getJson();
      assert.equal(impData.detected_encoding, 'gb18030');
      assert.equal(impData.inserted_tx, 1);
      assert.equal(impData.deduplicated, false);

      const txs = db.listTransactions();
      assert.equal(txs.length, 1);
      assert.equal(txs[0].symbol, '600519');
      assert.equal(txs[0].name, '贵州茅台');
      assert.equal(txs[0].quantity, 100);
      assert.equal(txs[0].price, 1500);
      assert.equal(txs[0].amount, 150000);
      assert.equal(txs[0].fee, 15);
    });
  });

  describe('2. column_overrides + 0-row lockout fix', () => {
    it('does not lock out 0-row import and succeeds on retry with column_overrides', async () => {
      // Truly unrecognizable header row so bestScore < 2 without column_overrides
      const weirdCsv = [
        'col_a,col_b,col_c,col_d,col_e,col_f',
        '510300,2026-04-05,买入,1000,3.80,3800',
      ].join('\n');
      const file_base64 = Buffer.from(weirdCsv, 'utf8').toString('base64');

      // Initial import without overrides -> 0 rows, NOT locked out
      const firstRes = await invokeRoute(mock.registeredRoutes, {
        method: 'POST',
        url: '/plugins/dsh-touguji/import/tabular',
        headers: { 'content-type': 'application/json' },
        body: {
          file_base64,
          filename: 'nonstandard.csv',
          dry_run: false,
          auto_sync_quotes: false,
        },
      });
      assert.equal(firstRes.getStatus(), 200);
      const firstData = firstRes.getJson();
      assert.equal(firstData.inserted_tx, 0);
      assert.equal(firstData.deduplicated, false);
      assert.equal(db.listTransactions().length, 0);
      assert.equal(db.listImportBatches().length, 0, '0-row import must NOT persist a batch row');

      const column_overrides = {
        symbol: 0,
        tx_date: 1,
        tx_type: 2,
        quantity: 3,
        price: 4,
        amount: 5,
      };

      // Dry-run retry with column_overrides -> would_insert > 0
      const dryRetryRes = await invokeRoute(mock.registeredRoutes, {
        method: 'POST',
        url: '/plugins/dsh-touguji/import/tabular',
        headers: { 'content-type': 'application/json' },
        body: {
          file_base64,
          filename: 'nonstandard.csv',
          dry_run: true,
          column_overrides,
        },
      });
      assert.equal(dryRetryRes.getStatus(), 200);
      const dryRetryData = dryRetryRes.getJson();
      assert.equal(dryRetryData.file_deduplicated, false);
      assert.ok(dryRetryData.would_insert > 0, 'Expected would_insert > 0 with column_overrides');
      assert.equal(dryRetryData.preview_rows[0].symbol, '510300');
      assert.equal(dryRetryData.preview_rows[0].quantity, 1000);
      assert.equal(db.listTransactions().length, 0);

      // Actual import with column_overrides -> succeeds!
      const impRetryRes = await invokeRoute(mock.registeredRoutes, {
        method: 'POST',
        url: '/plugins/dsh-touguji/import/tabular',
        headers: { 'content-type': 'application/json' },
        body: {
          file_base64,
          filename: 'nonstandard.csv',
          dry_run: false,
          column_overrides,
          auto_sync_quotes: false,
        },
      });
      assert.equal(impRetryRes.getStatus(), 200);
      const impRetryData = impRetryRes.getJson();
      assert.equal(impRetryData.inserted_tx, 1);
      assert.equal(impRetryData.deduplicated, false);
      assert.equal(db.listTransactions().length, 1);
      assert.equal(db.listImportBatches().length, 1);
    });
  });

  describe('3. Binary .xlsx ZIP header detection', () => {
    it('flags xlsx_detected with guidance warning and performs zero DB writes', () => {
      const xlsxBuf = Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x06, 0x00, 0x08, 0x00]);

      const preview = previewTabularBuffer(db, xlsxBuf, { filename: 'statement.xlsx' });
      assert.equal(preview.xlsx_detected, true);
      assert.equal(preview.detected_encoding, 'binary');
      assert.equal(preview.would_insert, 0);
      assert.ok(preview.warnings.length > 0);
      assert.ok(
        preview.warnings[0].includes('.xlsx'),
        `Expected friendly .xlsx warning, got: ${preview.warnings[0]}`,
      );

      const imported = importTabularBuffer(db, xlsxBuf, { filename: 'statement.xlsx' });
      assert.equal(imported.inserted_tx, 0);
      assert.equal(imported.detected_encoding, 'binary');
      assert.ok(imported.warnings.length > 0);
      assert.ok(
        imported.warnings[0].includes('.xlsx'),
        `Expected friendly .xlsx warning, got: ${imported.warnings[0]}`,
      );
      assert.equal(db.listTransactions().length, 0);
      assert.equal(db.listImportBatches().length, 0);
    });
  });

  describe('4. deleteImportBatch rollback & seedDemoPortfolio idempotency', () => {
    it('seeds demo idempotently, reports non-zero summary, and rolls back completely on delete', () => {
      const first = db.seedDemoPortfolio();
      assert.equal(first.ok, true);
      assert.equal(first.batch_id, 'bat_demo_sample');
      assert.equal(first.deduplicated, false);
      assert.ok(first.inserted_tx > 0);
      assert.ok(first.inserted_snapshots > 0);

      const second = db.seedDemoPortfolio();
      assert.equal(second.ok, true);
      assert.equal(second.batch_id, 'bat_demo_sample');
      assert.equal(second.deduplicated, true);
      assert.equal(second.inserted_tx, 0);
      assert.equal(second.inserted_snapshots, 0);

      const summaryBefore = computePortfolioSummary({
        accounts: db.listAccounts(),
        assets: db.listAssets(),
        transactions: db.listTransactions(),
        snapshots: db.listSnapshots(),
        navCache: db.getNavCacheMap(),
      });
      assert.ok(summaryBefore.positions.length > 0);
      assert.ok(summaryBefore.total_assets > 0);
      assert.notEqual(summaryBefore.total_pnl, 0);

      const delRes = db.deleteImportBatch('bat_demo_sample');
      assert.equal(delRes.ok, true);
      assert.equal(delRes.batch_id, 'bat_demo_sample');
      assert.equal(delRes.deleted_transactions, first.inserted_tx);
      assert.equal(delRes.deleted_snapshots, first.inserted_snapshots);

      assert.equal(db.getImportBatch('bat_demo_sample'), null);
      assert.equal(db.listTransactions().length, 0);
      assert.equal(db.listSnapshots().length, 0);

      const summaryAfter = computePortfolioSummary({
        accounts: db.listAccounts(),
        assets: db.listAssets(),
        transactions: db.listTransactions(),
        snapshots: db.listSnapshots(),
        navCache: db.getNavCacheMap(),
      });
      assert.equal(summaryAfter.positions.length, 0);
      assert.equal(summaryAfter.total_assets, 0);
      assert.equal(summaryAfter.total_pnl, 0);
    });

    it('removes archived screenshot file inside screenshotsDir on deleteImportBatch', () => {
      const shotRes = importScreenshot(db, {
        data_url: TINY_PNG_DATA_URL,
        filename: 'delete_me.png',
        hint_text: '当前持仓 510300',
        snapshot_date: '2026-04-18',
        holdings: [
          {
            symbol: '510300',
            name: '沪深300ETF',
            quantity: 1000,
            cost_price: 3.8,
            current_price: 4.0,
          },
        ],
      });
      assert.ok(shotRes.archive_path);
      assert.equal(fs.existsSync(shotRes.archive_path), true);

      const delRes = db.deleteImportBatch(shotRes.batch.id);
      assert.equal(delRes.ok, true);
      assert.equal(delRes.deleted_file, true);
      assert.equal(fs.existsSync(shotRes.archive_path), false);
      assert.equal(db.getImportBatch(shotRes.batch.id), null);
      assert.equal(db.listSnapshots().length, 0);
    });
  });

  describe('5. engine.ts snapshot anchor + incremental transactions fusion & price_source', () => {
    it('fuses baseline snapshot with post-anchor buy and sell accurately', () => {
      const acc = db.ensureAccount('融合测试账户', '华泰证券');
      db.recordSnapshot({
        account_id: acc.id,
        symbol: '510300',
        name: '沪深300ETF',
        asset_type: 'etf',
        snapshot_date: '2026-04-10',
        quantity: 10000,
        cost_price: 3.8,
        current_price: 3.9,
        market_value: 39000,
        unrealized_pnl: 1000,
      });

      // Post-anchor buy: qty 2000, price 4.00, amount 8000, fee 0
      db.recordTransaction({
        account_id: acc.id,
        symbol: '510300',
        name: '沪深300ETF',
        asset_type: 'etf',
        tx_type: 'buy',
        tx_date: '2026-04-11',
        quantity: 2000,
        price: 4.0,
        amount: 8000,
        fee: 0,
      });

      const afterBuy = computePortfolioSummary({
        accounts: db.listAccounts(),
        assets: db.listAssets(),
        transactions: db.listTransactions(),
        snapshots: db.listSnapshots(),
        navCache: new Map(),
        asOf: '2026-04-11',
      });
      const expectedAvgCost = (38000 + 8000) / 12000;
      const posAfterBuy = afterBuy.positions.find((p) => p.symbol === '510300');
      assert.ok(posAfterBuy);
      assert.equal(posAfterBuy.quantity, 12000);
      assert.ok(
        Math.abs(posAfterBuy.avg_cost - expectedAvgCost) < 1e-6,
        `Expected avg_cost ${expectedAvgCost}, got ${posAfterBuy.avg_cost}`,
      );

      // Post-anchor sell: qty 3000, price 4.20, amount 12600, fee 0
      db.recordTransaction({
        account_id: acc.id,
        symbol: '510300',
        name: '沪深300ETF',
        asset_type: 'etf',
        tx_type: 'sell',
        tx_date: '2026-04-12',
        quantity: 3000,
        price: 4.2,
        amount: 12600,
        fee: 0,
      });

      const afterSell = computePortfolioSummary({
        accounts: db.listAccounts(),
        assets: db.listAssets(),
        transactions: db.listTransactions(),
        snapshots: db.listSnapshots(),
        navCache: new Map(),
        asOf: '2026-04-12',
      });
      const posAfterSell = afterSell.positions.find((p) => p.symbol === '510300');
      assert.ok(posAfterSell);
      assert.equal(posAfterSell.quantity, 9000);
      const expectedRealized = Number(((4.2 - expectedAvgCost) * 3000).toFixed(2));
      assert.equal(posAfterSell.realized_pnl, expectedRealized);
    });

    it('reports price_source accurately across nav_cache, snapshot, tx, and cost', () => {
      const account = {
        id: 'acc_ps',
        name: '价格来源测试',
        platform: '测试',
        currency: 'CNY',
        created_at: '2026-04-01T00:00:00.000Z',
      };
      const baseSnap = {
        account_id: account.id,
        asset_type: 'a_stock',
        snapshot_date: '2026-04-10',
        quantity: 100,
        cost_price: 10,
        market_value: 1000,
        unrealized_pnl: 0,
        created_at: '2026-04-10T00:00:00.000Z',
      };

      const navCache = new Map([
        [
          '600519',
          {
            symbol: '600519',
            price_date: '2026-04-15',
            price: 1600,
            source: 'test',
            updated_at: '2026-04-15T00:00:00.000Z',
          },
        ],
      ]);

      const snapshots = [
        { ...baseSnap, id: 's1', symbol: '600519', name: '贵州茅台', current_price: 1500 },
        { ...baseSnap, id: 's2', symbol: '000001', name: '平安银行', current_price: 12 },
        { ...baseSnap, id: 's3', symbol: '600036', name: '招商银行', current_price: 0, cost_price: 35 },
      ];

      const transactions = [
        {
          id: 't1',
          account_id: account.id,
          symbol: '510300',
          name: '沪深300ETF',
          asset_type: 'etf',
          tx_type: 'buy',
          tx_date: '2026-04-11',
          quantity: 1000,
          price: 4.1,
          amount: 4100,
          fee: 0,
          currency: 'CNY',
          fingerprint: 'fp1',
          created_at: '2026-04-11T00:00:00.000Z',
        },
      ];

      const summary = computePortfolioSummary({
        accounts: [account],
        assets: [],
        transactions,
        snapshots,
        navCache,
        asOf: '2026-04-15',
      });

      const bySym = new Map(summary.positions.map((p) => [p.symbol, p]));
      assert.equal(bySym.get('600519')?.price_source, 'nav_cache');
      assert.equal(bySym.get('000001')?.price_source, 'snapshot');
      assert.equal(bySym.get('510300')?.price_source, 'tx');
      assert.equal(bySym.get('600036')?.price_source, 'cost');
    });
  });

  describe('6. touguji_upsert_holdings, screenshot-parse, imports routes & client bundle', () => {
    it('registers touguji_upsert_holdings as the 9th tool and creates batch + snapshots', async () => {
      await new Promise((r) => setTimeout(r, 20));
      assert.equal(mock.registeredTools.size, 9);
      const tool = mock.registeredTools.get('touguji_upsert_holdings');
      assert.ok(tool, 'Missing touguji_upsert_holdings tool');

      const res = await tool.execute({
        platform: '东方财富',
        account_name: '基准账户',
        snapshot_date: '2026-04-16',
        auto_sync_quotes: false,
        holdings: [
          { symbol: '600519', name: '贵州茅台', quantity: 100, cost_price: 1450 },
          { symbol: '510300', name: '沪深300ETF', quantity: 5000, cost_price: 3.85 },
        ],
      });
      assert.equal(res.ok, true);
      assert.ok(res.batch?.id);
      assert.equal(res.inserted_snapshots, 2);
      assert.equal(db.listSnapshots().length, 2);
      assert.ok(db.getImportBatch(res.batch.id));
    });

    it('handles POST /import/screenshot-parse gracefully without session and GET/DELETE /imports', async () => {
      // Seed a screenshot batch first
      const shotRes = await invokeRoute(mock.registeredRoutes, {
        method: 'POST',
        url: '/plugins/dsh-touguji/import/screenshot',
        headers: { 'content-type': 'application/json' },
        body: {
          data_url: TINY_PNG_DATA_URL,
          filename: 'parse_target.png',
          hint_text: '持仓截图',
          snapshot_date: '2026-04-19',
        },
      });
      assert.equal(shotRes.getStatus(), 200);
      const shotData = shotRes.getJson();
      const batchId = shotData.batch.id;
      assert.ok(batchId);

      // Verify screenshot-parse without session_id returns graceful fallback
      const parseRes = await invokeRoute(mock.registeredRoutes, {
        method: 'POST',
        url: '/plugins/dsh-touguji/import/screenshot-parse',
        headers: { 'content-type': 'application/json' },
        body: { batch_id: batchId },
      });
      assert.equal(parseRes.getStatus(), 200);
      const parseData = parseRes.getJson();
      assert.equal(parseData.ok, true);
      assert.equal(parseData.queued, false);
      assert.equal(parseData.batch_id, batchId);
      assert.ok(parseData.archive_path);
      assert.ok(typeof parseData.prompt_text === 'string' && parseData.prompt_text.includes(parseData.archive_path));

      // Verify unique route path + auth: 'required' for /plugins/dsh-touguji/imports
      const importsRoutes = mock.registeredRoutes.filter(
        (r) => r.path === '/plugins/dsh-touguji/imports',
      );
      assert.equal(importsRoutes.length, 1);
      assert.equal(importsRoutes[0].auth, 'required');

      // GET /imports
      const listRes = await invokeRoute(mock.registeredRoutes, {
        method: 'GET',
        url: '/plugins/dsh-touguji/imports',
      });
      assert.equal(listRes.getStatus(), 200);
      const listData = listRes.getJson();
      assert.ok(listData.imports.some((b) => b.id === batchId));

      // DELETE /imports?id=...
      const delRes = await invokeRoute(mock.registeredRoutes, {
        method: 'DELETE',
        url: `/plugins/dsh-touguji/imports?id=${encodeURIComponent(batchId)}`,
      });
      assert.equal(delRes.getStatus(), 200);
      const delData = delRes.getJson();
      assert.equal(delData.ok, true);
      assert.equal(delData.batch_id, batchId);
      assert.equal(db.getImportBatch(batchId), null);

      // Re-deleting returns 404
      const delAgain = await invokeRoute(mock.registeredRoutes, {
        method: 'DELETE',
        url: `/plugins/dsh-touguji/imports?id=${encodeURIComponent(batchId)}`,
      });
      assert.equal(delAgain.getStatus(), 404);
    });

    it('loads client/client.js in node:vm sandbox exporting apply (fn) and inject (["slots"])', () => {
      const clientPath = path.resolve(process.cwd(), 'client', 'client.js');
      const code = fs.readFileSync(clientPath, 'utf8');

      let loadedDef = null;
      const stubRequire = (id) => {
        if (id === 'react') {
          return {
            createElement: () => null,
            useState: (v) => [v, () => {}],
            useEffect: () => {},
            useMemo: (fn) => fn(),
            useCallback: (fn) => fn,
            useRef: (v) => ({ current: v }),
            Fragment: 'Fragment',
          };
        }
        if (id === 'react/jsx-runtime') {
          return {
            jsx: () => null,
            jsxs: () => null,
            Fragment: 'Fragment',
          };
        }
        return {};
      };

      const sandbox = {
        window: {
          __ModuleLoader__: {
            load(def) {
              loadedDef = def;
            },
          },
        },
        document: {
          getElementById: () => null,
          createElement: () => ({ id: '', textContent: '', setAttribute: () => {} }),
          head: { appendChild: () => {} },
        },
        console,
        setTimeout,
        clearTimeout,
      };

      vm.runInNewContext(code, sandbox, { filename: 'client/client.js' });
      assert.ok(loadedDef, 'ModuleLoader.load was not invoked');
      const modExports = loadedDef.factory(stubRequire);
      assert.equal(typeof modExports.apply, 'function');
      assert.ok(Array.isArray(modExports.inject) || typeof modExports.inject?.length === 'number');
      assert.deepEqual([...modExports.inject], ['slots']);
    });
  });
});
