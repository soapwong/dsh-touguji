import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import vm from 'node:vm';
import { apply, authenticatedWebRoutes } from '../lib/index.js';

const TINY_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
const TINY_PNG_BYTES = Buffer.from(TINY_PNG_BASE64, 'base64');
const TINY_PNG_DATA_URL = `data:image/png;base64,${TINY_PNG_BASE64}`;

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
    // Cordis-style guard getters: direct access without inject throws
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
    getBuffer() {
      return Buffer.concat(chunks);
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

async function invokeRoute(routes, { method = 'GET', url, headers = {}, body = null, peer }) {
  const route = matchRoute(routes, method, url);
  assert.ok(route, `Route not found: ${method} ${url}`);
  const { req, res, emitBody } = createMockReqRes({ method, url, headers, body });
  const promise = Promise.resolve(route.handler(req, res, peer));
  queueMicrotask(emitBody);
  await promise;
  return res;
}

let tmpDir;
let mock;
let db;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'touguji-host-test-'));
  mock = createMockCtx(undefined);
  const res = apply(mock.ctx, { dataDir: tmpDir });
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

describe('host plugin registration & tools', () => {
  it('registers all 8 touguji_* tools and /touguji command', async () => {
    // registerTougujiTools is async because of optional dynamic import of @deepseek-ai/dsh-tools
    await new Promise((r) => setTimeout(r, 20));

    const expectedTools = [
      'touguji_import_screenshot',
      'touguji_import_file',
      'touguji_record_tx',
      'touguji_portfolio_summary',
      'touguji_pnl_calendar',
      'touguji_lookthrough',
      'touguji_sync_quotes',
      'touguji_save_review',
    ];
    for (const name of expectedTools) {
      assert.ok(mock.registeredTools.has(name), `Missing tool: ${name}`);
    }
    assert.ok(mock.registeredCommands.size >= 1, 'Expected /touguji command to be registered');
    assert.ok(mock.promptSections.length >= 1, 'Expected systemPrompt section to be registered');
  });

  it('invokes core touguji_* tools end-to-end', async () => {
    await new Promise((r) => setTimeout(r, 20));

    // 1. touguji_record_tx
    const txRes = await mock.registeredTools.get('touguji_record_tx').execute({
      symbol: '600519',
      name: '贵州茅台',
      tx_type: 'buy',
      tx_date: '2026-04-01',
      quantity: 100,
      price: 1500,
      amount: 150000,
      fee: 15,
    });
    assert.ok(txRes);

    // System prompt section must use `text` (DSH calls .indexOf on section.text)
    assert.ok(mock.promptSections.length >= 1, 'Expected at least 1 system prompt section');
    assert.equal(typeof mock.promptSections[0].text, 'string');
    assert.ok(mock.promptSections[0].text.indexOf('投股基') >= 0);

    // 2. touguji_import_screenshot (with image bytes)
    const shotRes = await mock.registeredTools.get('touguji_import_screenshot').execute({
      data_url: TINY_PNG_DATA_URL,
      filename: 'holdings.png',
      hint_text: '当前持仓 贵州茅台',
      snapshot_date: '2026-04-15',
      holdings: [
        {
          symbol: '600519',
          name: '贵州茅台',
          quantity: 100,
          cost_price: 1500,
          current_price: 1600,
          market_value: 160000,
          unrealized_pnl: 10000,
          daily_pnl: 500,
        },
      ],
    });
    assert.ok(shotRes);
    assert.equal(shotRes.category, 'holdings_snapshot');

    // 2b. touguji_import_screenshot (structured-only from chat pasted image without file_path/data_url)
    const chatShotRes = await mock.registeredTools.get('touguji_import_screenshot').execute({
      platform: '同花顺',
      snapshot_date: '2026-04-16',
      holdings: [
        {
          symbol: '601888',
          name: '中国中免',
          quantity: 2000,
        },
        {
          symbol: '600570',
          name: '恒生电子',
          quantity: 5400,
        },
      ],
    });
    assert.ok(chatShotRes);
    assert.equal(chatShotRes.category, 'holdings_snapshot');
    assert.equal(chatShotRes.inserted_snapshots, 2);

    // 3. touguji_import_file
    const csvPath = path.join(tmpDir, 'import.csv');
    fs.writeFileSync(
      csvPath,
      '成交日期,证券代码,证券名称,操作,成交数量,成交均价,成交金额,手续费\n2026-04-02,510300,沪深300ETF,买入,1000,3.8,3800,1\n',
      'utf8',
    );
    const fileRes = await mock.registeredTools.get('touguji_import_file').execute({
      file_path: csvPath,
    });
    assert.ok(fileRes);
    assert.equal(fileRes.inserted_tx, 1);

    // 4. touguji_portfolio_summary
    const summaryRes = await mock.registeredTools.get('touguji_portfolio_summary').execute({});
    assert.ok(summaryRes);
    assert.ok(summaryRes.total_assets > 0);

    // 5. touguji_pnl_calendar
    const calRes = await mock.registeredTools.get('touguji_pnl_calendar').execute({
      month: '2026-04',
    });
    assert.ok(calRes);
    assert.equal(calRes.days.length, 30);

    // 6. touguji_lookthrough
    const ltRes = await mock.registeredTools.get('touguji_lookthrough').execute({});
    assert.ok(ltRes);
    assert.ok(typeof ltRes.equity_pct === 'number');

    // 7. touguji_save_review
    const revRes = await mock.registeredTools.get('touguji_save_review').execute({
      period: '2026-04',
      title: '四月复盘',
      content: '整体表现稳健',
    });
    assert.ok(revRes);
  });
});

describe('HTTP route auth fail-closed & endpoints', () => {
  it('enforces fail-closed auth: 503 without peer/gate, 401 unauth, 403 non-owner, 200 owner', async () => {
    const routes = [];
    const raw = { register: (r) => routes.push(r) };
    const authed = authenticatedWebRoutes(raw, () => undefined);
    authed.register({
      method: 'GET',
      path: '/test',
      handler: (_req, res) => {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true }));
      },
    });

    // Missing peer & missing gate -> 503
    const r503 = await invokeRoute(routes, { url: '/test' });
    assert.equal(r503.getStatus(), 503);

    // Unauthenticated peer -> 401
    const r401 = await invokeRoute(routes, {
      url: '/test',
      peer: { authenticated: false },
    });
    assert.equal(r401.getStatus(), 401);

    // Authenticated non-owner peer -> 403
    const r403 = await invokeRoute(routes, {
      url: '/test',
      peer: { authenticated: true, role: 'guest' },
    });
    assert.equal(r403.getStatus(), 403);

    // Authenticated owner peer -> 200
    const r200 = await invokeRoute(routes, {
      url: '/test',
      peer: { authenticated: true, role: 'owner' },
    });
    assert.equal(r200.getStatus(), 200);
  });

  it('serves summary, screenshot import/list/image bytes, and rejects path traversal', async () => {
    const ownerPeer = { authenticated: true, role: 'owner' };
    for (const route of mock.registeredRoutes) {
      assert.equal(route.auth, 'required', `Route ${route.path} must declare auth: 'required'`);
    }

    const sumRes = await invokeRoute(mock.registeredRoutes, {
      method: 'GET',
      url: '/plugins/dsh-touguji/summary',
      peer: ownerPeer,
    });
    assert.equal(sumRes.getStatus(), 200);
    const sumData = sumRes.getJson();
    assert.equal(typeof sumData.total_assets, 'number');

    const badMethodRes = await invokeRoute(mock.registeredRoutes, {
      method: 'POST',
      url: '/plugins/dsh-touguji/summary',
      peer: ownerPeer,
    });
    assert.equal(badMethodRes.getStatus(), 405);

    const impRes = await invokeRoute(mock.registeredRoutes, {
      method: 'POST',
      url: '/plugins/dsh-touguji/import/screenshot',
      headers: { 'content-type': 'application/json' },
      body: {
        data_url: TINY_PNG_DATA_URL,
        filename: 'api_shot.png',
        hint_text: '当前持仓',
        snapshot_date: '2026-04-20',
      },
      peer: ownerPeer,
    });
    assert.equal(impRes.getStatus(), 200);
    const impData = impRes.getJson();
    const batchId = impData.batch?.id ?? impData.data?.batch?.id;
    assert.ok(batchId, 'Expected imported screenshot batch id');

    const listRes = await invokeRoute(mock.registeredRoutes, {
      method: 'GET',
      url: '/plugins/dsh-touguji/screenshots',
      peer: ownerPeer,
    });
    assert.equal(listRes.getStatus(), 200);

    const imgRes = await invokeRoute(mock.registeredRoutes, {
      method: 'GET',
      url: `/plugins/dsh-touguji/screenshot?id=${encodeURIComponent(batchId)}`,
      peer: ownerPeer,
    });
    assert.equal(imgRes.getStatus(), 200);
    assert.deepEqual(imgRes.getBuffer(), TINY_PNG_BYTES);

    // Path traversal batch must be rejected
    const badBatch = db.insertImportBatch({
      source_type: 'screenshot',
      platform: 'test',
      category: 'other',
      file_hash: 'deadbeef00000000',
      archive_path: '../../package.json',
      row_count: 0,
      inserted_count: 0,
      skipped_count: 0,
    });
    const travRes = await invokeRoute(mock.registeredRoutes, {
      method: 'GET',
      url: `/plugins/dsh-touguji/screenshot?id=${encodeURIComponent(badBatch.id)}`,
      peer: ownerPeer,
    });
    assert.ok(
      travRes.getStatus() >= 400 && travRes.getStatus() < 500,
      `Expected 4xx for path traversal, got ${travRes.getStatus()}`,
    );
  });
});

describe('client/client.js bundle smoke check', () => {
  it('uses window.__ModuleLoader__.load and exports apply (fn) and inject (array)', () => {
    const clientPath = path.resolve(process.cwd(), 'client', 'client.js');
    const code = fs.readFileSync(clientPath, 'utf8');
    assert.ok(
      code.startsWith('window.__ModuleLoader__.load({ id: "dsh-touguji"'),
      'client/client.js must start with window.__ModuleLoader__.load({ id: "dsh-touguji"',
    );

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
    assert.equal(typeof loadedDef.factory, 'function', 'Expected factory function');

    const modExports = loadedDef.factory(stubRequire);
    assert.equal(typeof modExports.apply, 'function', 'Expected exported apply function');
    assert.ok(Array.isArray(modExports.inject), 'Expected exported inject array');
  });
});
