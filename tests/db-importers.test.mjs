import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { TougujiDB } from '../lib/db.js';
import {
  decodeBuffer,
  importScreenshot,
  importTabularBuffer,
  parseTabularContent,
} from '../lib/importers/index.js';

// Minimal valid 1x1 transparent PNG
const TINY_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
const TINY_PNG_DATA_URL = `data:image/png;base64,${TINY_PNG_BASE64}`;

// Real GBK bytes for: "证券代码,证券名称"
const GBK_HEADER_BYTES = Buffer.from([
  0xd6, 0xa4, 0xc8, 0xaf, // 证券
  0xb4, 0xfa, 0xc2, 0xeb, // 代码
  0x2c,                   // ,
  0xd6, 0xa4, 0xc8, 0xaf, // 证券
  0xc3, 0xfb, 0xb3, 0xc6, // 名称
]);

let tmpDir;
let db;

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'touguji-db-test-'));
  db = new TougujiDB(tmpDir);
});

afterEach(() => {
  try {
    db?.close();
  } catch {
    // ignore
  }
  if (tmpDir && fs.existsSync(tmpDir)) {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

describe('TougujiDB basics & idempotency', () => {
  it('deduplicates identical transactions via fingerprint', () => {
    const first = db.recordTransaction({
      account_name: '默认证券',
      platform: '同花顺',
      symbol: '600519',
      name: '贵州茅台',
      tx_type: 'buy',
      tx_date: '2026-01-10',
      quantity: 100,
      price: 1500,
      amount: 150000,
      fee: 15,
    });
    assert.equal(first.inserted, true);

    const dup = db.recordTransaction({
      account_name: '默认证券',
      platform: '同花顺',
      symbol: '600519.SH',
      name: '贵州茅台',
      tx_type: 'buy',
      tx_date: '2026-01-10',
      quantity: 100,
      price: 1500,
      amount: 150000,
      fee: 15,
    });
    assert.equal(dup.inserted, false);
    assert.equal(dup.transaction.id, first.transaction.id);
    assert.equal(db.listTransactions().length, 1);
  });
});

describe('decodeBuffer', () => {
  it('decodes UTF-8, UTF-8 with BOM, and GBK/GB18030 Chinese bytes', () => {
    const utf8 = decodeBuffer(Buffer.from('证券代码,证券名称', 'utf8'));
    assert.equal(utf8.text, '证券代码,证券名称');
    assert.match(utf8.encoding.toLowerCase(), /utf-?8/);

    const bom = Buffer.concat([
      Buffer.from([0xef, 0xbb, 0xbf]),
      Buffer.from('证券代码,证券名称', 'utf8'),
    ]);
    const utf8Bom = decodeBuffer(bom);
    assert.equal(utf8Bom.text, '证券代码,证券名称');
    assert.ok(!utf8Bom.text.startsWith('\uFEFF'));

    const gbk = decodeBuffer(GBK_HEADER_BYTES);
    assert.equal(gbk.text, '证券代码,证券名称');
    assert.match(gbk.encoding.toLowerCase(), /gb18030|gbk/);
  });
});

describe('parseTabularContent & importTabularBuffer', () => {
  it('parses and idempotently imports Tonghuashun-style CSV', () => {
    const csv = [
      '成交日期,证券代码,证券名称,操作,成交数量,成交均价,成交金额,手续费',
      '2026-02-01,600519,贵州茅台,买入,100,1500.00,150000.00,15.00',
      '2026-02-10,510300,沪深300ETF,买入,1000,3.80,3800.00,1.00',
    ].join('\n');

    const parsed = parseTabularContent(csv, { sourceType: 'csv' });
    assert.equal(parsed.transactions.length, 2);
    assert.equal(parsed.transactions[0].symbol, '600519');
    assert.equal(parsed.transactions[0].tx_type, 'buy');
    assert.equal(parsed.transactions[0].quantity, 100);
    assert.equal(parsed.transactions[0].fee, 15);

    const res1 = importTabularBuffer(db, Buffer.from(csv, 'utf8'), {
      sourceType: 'csv',
      filename: 'ths_trades.csv',
    });
    assert.equal(res1.deduplicated, false);
    assert.equal(res1.inserted_tx, 2);
    assert.equal(res1.skipped_tx, 0);

    // Exact same file bytes -> deduplicated batch
    const res2 = importTabularBuffer(db, Buffer.from(csv, 'utf8'), {
      sourceType: 'csv',
      filename: 'ths_trades.csv',
    });
    assert.equal(res2.deduplicated, true);
    assert.equal(db.listTransactions().length, 2);

    // Slightly different buffer (extra trailing newline) with same rows -> tx fingerprint dedup skips rows
    const res3 = importTabularBuffer(db, Buffer.from(`${csv}\n`, 'utf8'), {
      sourceType: 'csv',
      filename: 'ths_trades_copy.csv',
    });
    assert.equal(res3.inserted_tx, 0);
    assert.equal(res3.skipped_tx, 2);
  });

  it('parses Alipay-style CSV, JSON, and tab-separated paste', () => {
    const alipayCsv = [
      '交易时间,基金代码,基金名称,交易类型,确认金额,确认份额,手续费',
      '2026-03-01 14:30:00,110011,易方达优质精选混合,申购,5000.00,1000.00,7.50',
      '2026-03-15 10:00:00,110011,易方达优质精选混合,赎回,2600.00,500.00,0.00',
    ].join('\n');
    const rAli = importTabularBuffer(db, Buffer.from(alipayCsv, 'utf8'), {
      sourceType: 'csv',
      filename: 'alipay_funds.csv',
    });
    assert.equal(rAli.inserted_tx, 2);
    assert.ok(rAli.detected_platform.includes('支付宝') || rAli.detected_platform.length > 0);

    const jsonText = JSON.stringify([
      {
        tx_date: '2026-03-20',
        symbol: '300750',
        name: '宁德时代',
        tx_type: 'buy',
        quantity: 200,
        price: 210,
        amount: 42000,
        fee: 8,
      },
    ]);
    const rJson = importTabularBuffer(db, Buffer.from(jsonText, 'utf8'), {
      sourceType: 'json',
      filename: 'trades.json',
    });
    assert.equal(rJson.inserted_tx, 1);

    const tsvText = [
      '日期\t代码\t名称\t操作\t数量\t价格\t金额\t手续费',
      '2026-03-22\t00700\t腾讯控股\t买入\t100\t350\t35000\t20',
    ].join('\n');
    const rTsv = parseTabularContent(tsvText, { sourceType: 'tsv' });
    assert.equal(rTsv.transactions.length, 1);
    assert.equal(rTsv.transactions[0].symbol, '00700.HK');
  });
});

describe('importScreenshot', () => {
  it('archives PNG under YYYY-MM/<category>/<hash16>.png, updates nav_cache, and deduplicates re-imports', () => {
    const res1 = importScreenshot(db, {
      data_url: TINY_PNG_DATA_URL,
      filename: 'ths_holdings.png',
      platform: '同花顺',
      hint_text: '当前持仓 总市值 160000',
      snapshot_date: '2026-04-15',
      holdings: [
        {
          symbol: '600519',
          name: '贵州茅台',
          quantity: 100,
          cost_price: 1500,
          current_price: 1620,
          market_value: 162000,
          unrealized_pnl: 12000,
          daily_pnl: 800,
        },
      ],
      transactions: [
        {
          symbol: '600519',
          name: '贵州茅台',
          tx_type: 'buy',
          tx_date: '2026-04-10',
          quantity: 100,
          price: 1500,
          amount: 150000,
          fee: 15,
        },
      ],
    });

    assert.equal(res1.deduplicated, false);
    assert.equal(res1.category, 'holdings_snapshot');
    const relArchive = path.relative(db.getScreenshotsDir(), res1.archive_path).replace(/\\/g, '/');
    assert.match(relArchive, /^2026-04\/holdings_snapshot\/[0-9a-f]{16}\.png$/);
    assert.ok(fs.existsSync(res1.archive_path));
    assert.equal(res1.inserted_snapshots, 1);
    assert.equal(res1.inserted_tx, 1);

    // nav_cache updated from current_price
    const nav = db.getNavCacheMap().get('600519');
    assert.ok(nav);
    assert.equal(nav.price, 1620);

    // Re-import exact same image with NO structured data -> deduplicated: true
    const res2 = importScreenshot(db, {
      data_url: TINY_PNG_DATA_URL,
      filename: 'ths_holdings_reimport.png',
      platform: '同花顺',
      snapshot_date: '2026-04-15',
    });
    assert.equal(res2.deduplicated, true);
    assert.equal(res2.batch.id, res1.batch.id);
    assert.equal(res2.archive_path, res1.archive_path);

    // Re-import exact same image with incremental daily_pnl -> updates batch
    const res3 = importScreenshot(db, {
      data_url: TINY_PNG_DATA_URL,
      filename: 'ths_holdings_reimport.png',
      platform: '同花顺',
      snapshot_date: '2026-04-15',
      daily_pnl: [
        {
          date: '2026-04-15',
          daily_pnl: 1500,
          total_assets: 162000,
        },
      ],
    });
    assert.equal(res3.batch.id, res1.batch.id);
    assert.equal(res3.archive_path, res1.archive_path);
    assert.ok(res3.inserted_snapshots >= 1);
  });
});
