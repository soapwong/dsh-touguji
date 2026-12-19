/**
 * 投股基 (dsh-touguji) — 本地 SQLite 持久层（零原生依赖，基于 Node 24 node:sqlite）
 */
import { createHash, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { classifyAsset } from './classifier.js';
function round6(n) {
    const num = Number.isFinite(n) ? n : 0;
    return (Math.round(num * 1_000_000) / 1_000_000).toFixed(6);
}
function nowIso() {
    return new Date().toISOString();
}
export function computeTransactionFingerprint(params) {
    const payload = [
        params.account_id.trim(),
        params.symbol.trim().toUpperCase(),
        params.tx_type.trim(),
        params.tx_date.trim(),
        round6(params.quantity),
        round6(params.price),
        round6(params.amount),
        round6(params.fee),
    ].join('|');
    return createHash('sha256').update(payload, 'utf8').digest('hex');
}
export function defaultDataDir() {
    return path.join(os.homedir(), '.dsh', 'touguji');
}
export class TougujiDB {
    db;
    dataDir;
    screenshotsDir;
    isMemory;
    constructor(dataDir) {
        const resolved = dataDir ?? defaultDataDir();
        this.isMemory = resolved === ':memory:';
        this.dataDir = this.isMemory ? ':memory:' : path.resolve(resolved);
        this.screenshotsDir = this.isMemory
            ? path.join(os.tmpdir(), 'dsh-touguji-memory-screenshots')
            : path.join(this.dataDir, 'screenshots');
        if (!this.isMemory) {
            fs.mkdirSync(this.dataDir, { recursive: true });
            fs.mkdirSync(this.screenshotsDir, { recursive: true });
        }
        const dbPath = this.isMemory ? ':memory:' : path.join(this.dataDir, 'touguji.db');
        this.db = new DatabaseSync(dbPath);
        if (!this.isMemory) {
            this.db.exec('PRAGMA journal_mode = WAL;');
        }
        this.db.exec('PRAGMA foreign_keys = ON;');
        this.initSchema();
    }
    initSchema() {
        this.db.exec(`
      CREATE TABLE IF NOT EXISTS accounts (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        platform TEXT NOT NULL,
        currency TEXT NOT NULL DEFAULT 'CNY',
        note TEXT,
        created_at TEXT NOT NULL,
        UNIQUE(name, platform)
      );

      CREATE TABLE IF NOT EXISTS assets (
        symbol TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        asset_type TEXT NOT NULL,
        market TEXT NOT NULL,
        category TEXT,
        sector TEXT,
        currency TEXT NOT NULL DEFAULT 'CNY',
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY,
        account_id TEXT NOT NULL,
        symbol TEXT NOT NULL,
        name TEXT NOT NULL,
        asset_type TEXT NOT NULL,
        tx_type TEXT NOT NULL,
        tx_date TEXT NOT NULL,
        quantity REAL NOT NULL DEFAULT 0,
        price REAL NOT NULL DEFAULT 0,
        amount REAL NOT NULL DEFAULT 0,
        fee REAL NOT NULL DEFAULT 0,
        currency TEXT NOT NULL DEFAULT 'CNY',
        note TEXT,
        source_batch_id TEXT,
        fingerprint TEXT NOT NULL UNIQUE,
        created_at TEXT NOT NULL,
        FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_tx_account_date ON transactions(account_id, tx_date);
      CREATE INDEX IF NOT EXISTS idx_tx_symbol_date ON transactions(symbol, tx_date);
      CREATE INDEX IF NOT EXISTS idx_tx_date ON transactions(tx_date);

      CREATE TABLE IF NOT EXISTS snapshots (
        id TEXT PRIMARY KEY,
        account_id TEXT NOT NULL,
        symbol TEXT NOT NULL,
        name TEXT NOT NULL,
        asset_type TEXT NOT NULL,
        snapshot_date TEXT NOT NULL,
        quantity REAL NOT NULL DEFAULT 0,
        cost_price REAL NOT NULL DEFAULT 0,
        current_price REAL NOT NULL DEFAULT 0,
        market_value REAL NOT NULL DEFAULT 0,
        unrealized_pnl REAL NOT NULL DEFAULT 0,
        daily_pnl REAL,
        source_batch_id TEXT,
        created_at TEXT NOT NULL,
        UNIQUE(account_id, symbol, snapshot_date),
        FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_snap_date ON snapshots(snapshot_date);
      CREATE INDEX IF NOT EXISTS idx_snap_symbol ON snapshots(symbol);

      CREATE TABLE IF NOT EXISTS nav_cache (
        symbol TEXT PRIMARY KEY,
        price_date TEXT NOT NULL,
        price REAL NOT NULL,
        prev_price REAL,
        daily_change_pct REAL,
        source TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS fund_holdings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        fund_symbol TEXT NOT NULL,
        report_date TEXT NOT NULL,
        stock_symbol TEXT NOT NULL,
        stock_name TEXT NOT NULL,
        sector TEXT,
        weight REAL NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_fund_holdings_fund ON fund_holdings(fund_symbol, report_date);

      CREATE TABLE IF NOT EXISTS import_batches (
        id TEXT PRIMARY KEY,
        source_type TEXT NOT NULL,
        platform TEXT NOT NULL,
        filename TEXT,
        category TEXT,
        file_hash TEXT NOT NULL UNIQUE,
        archive_path TEXT,
        row_count INTEGER NOT NULL DEFAULT 0,
        inserted_count INTEGER NOT NULL DEFAULT 0,
        skipped_count INTEGER NOT NULL DEFAULT 0,
        summary TEXT,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS review_notes (
        id TEXT PRIMARY KEY,
        period TEXT NOT NULL,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        tags_json TEXT,
        created_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_review_notes_period ON review_notes(period);
    `);
    }
    getDataDir() {
        return this.dataDir;
    }
    getScreenshotsDir() {
        return this.screenshotsDir;
    }
    close() {
        this.db.close();
    }
    // ==================== Accounts ====================
    ensureAccount(name, platform = '通用', currency = 'CNY', note) {
        const cleanName = name.trim() || '默认账户';
        const cleanPlatform = platform.trim() || '通用';
        const cleanCurrency = (currency || 'CNY').trim().toUpperCase();
        const existing = this.db
            .prepare('SELECT id, name, platform, currency, note, created_at FROM accounts WHERE name = ? AND platform = ?')
            .get(cleanName, cleanPlatform);
        if (existing) {
            return {
                id: String(existing.id),
                name: String(existing.name),
                platform: String(existing.platform),
                currency: String(existing.currency),
                note: existing.note != null ? String(existing.note) : undefined,
                created_at: String(existing.created_at),
            };
        }
        const account = {
            id: `acc_${randomUUID().slice(0, 12)}`,
            name: cleanName,
            platform: cleanPlatform,
            currency: cleanCurrency,
            note,
            created_at: nowIso(),
        };
        this.db
            .prepare('INSERT INTO accounts (id, name, platform, currency, note, created_at) VALUES (?, ?, ?, ?, ?, ?)')
            .run(account.id, account.name, account.platform, account.currency, account.note ?? null, account.created_at);
        return account;
    }
    findAccount(name, platform = '通用') {
        const cleanName = name.trim() || '默认账户';
        const cleanPlatform = platform.trim() || '通用';
        const existing = this.db
            .prepare('SELECT id, name, platform, currency, note, created_at FROM accounts WHERE name = ? AND platform = ?')
            .get(cleanName, cleanPlatform);
        if (!existing)
            return null;
        return {
            id: String(existing.id),
            name: String(existing.name),
            platform: String(existing.platform),
            currency: String(existing.currency),
            note: existing.note != null ? String(existing.note) : undefined,
            created_at: String(existing.created_at),
        };
    }
    listAccounts() {
        const rows = this.db
            .prepare('SELECT id, name, platform, currency, note, created_at FROM accounts ORDER BY created_at ASC')
            .all();
        return rows.map((r) => ({
            id: String(r.id),
            name: String(r.name),
            platform: String(r.platform),
            currency: String(r.currency),
            note: r.note != null ? String(r.note) : undefined,
            created_at: String(r.created_at),
        }));
    }
    // ==================== Assets ====================
    upsertAsset(input) {
        const classified = classifyAsset(input.symbol, input.name);
        const existing = this.getAsset(classified.symbol);
        const symbol = classified.symbol;
        const name = (input.name && input.name.trim()) ||
            (existing && existing.name && existing.name !== symbol ? existing.name : symbol);
        const asset_type = input.asset_type ?? existing?.asset_type ?? classified.asset_type;
        const market = input.market ?? existing?.market ?? classified.market;
        const category = input.category ?? existing?.category ?? classified.category;
        const sector = input.sector && input.sector !== '其他'
            ? input.sector
            : existing?.sector && existing.sector !== '其他'
                ? existing.sector
                : (classified.sector ?? input.sector ?? existing?.sector);
        const currency = input.currency ?? existing?.currency ?? classified.currency;
        const updated_at = nowIso();
        this.db
            .prepare(`
        INSERT INTO assets (symbol, name, asset_type, market, category, sector, currency, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(symbol) DO UPDATE SET
          name = excluded.name,
          asset_type = excluded.asset_type,
          market = excluded.market,
          category = excluded.category,
          sector = excluded.sector,
          currency = excluded.currency,
          updated_at = excluded.updated_at
      `)
            .run(symbol, name, asset_type, market, category ?? null, sector ?? null, currency, updated_at);
        return {
            symbol,
            name,
            asset_type,
            market,
            category,
            sector,
            currency,
            updated_at,
        };
    }
    getAsset(symbol) {
        const normalized = classifyAsset(symbol).symbol;
        const r = this.db
            .prepare('SELECT symbol, name, asset_type, market, category, sector, currency, updated_at FROM assets WHERE symbol = ?')
            .get(normalized);
        if (!r)
            return null;
        return {
            symbol: String(r.symbol),
            name: String(r.name),
            asset_type: String(r.asset_type),
            market: String(r.market),
            category: r.category != null ? String(r.category) : undefined,
            sector: r.sector != null ? String(r.sector) : undefined,
            currency: String(r.currency),
            updated_at: String(r.updated_at),
        };
    }
    listAssets() {
        const rows = this.db
            .prepare('SELECT symbol, name, asset_type, market, category, sector, currency, updated_at FROM assets ORDER BY symbol ASC')
            .all();
        return rows.map((r) => ({
            symbol: String(r.symbol),
            name: String(r.name),
            asset_type: String(r.asset_type),
            market: String(r.market),
            category: r.category != null ? String(r.category) : undefined,
            sector: r.sector != null ? String(r.sector) : undefined,
            currency: String(r.currency),
            updated_at: String(r.updated_at),
        }));
    }
    // ==================== Transactions ====================
    rowToTransaction(r) {
        return {
            id: String(r.id),
            account_id: String(r.account_id),
            symbol: String(r.symbol),
            name: String(r.name),
            asset_type: String(r.asset_type),
            tx_type: String(r.tx_type),
            tx_date: String(r.tx_date),
            quantity: Number(r.quantity),
            price: Number(r.price),
            amount: Number(r.amount),
            fee: Number(r.fee),
            currency: String(r.currency),
            note: r.note != null ? String(r.note) : undefined,
            source_batch_id: r.source_batch_id != null ? String(r.source_batch_id) : undefined,
            fingerprint: String(r.fingerprint),
            created_at: String(r.created_at),
        };
    }
    hasTransactionFingerprint(fingerprint) {
        const row = this.db
            .prepare('SELECT 1 FROM transactions WHERE fingerprint = ? LIMIT 1')
            .get(fingerprint);
        return row !== undefined;
    }
    recordTransaction(input) {
        const isCashOnly = input.tx_type === 'deposit' || input.tx_type === 'withdraw' || input.tx_type === 'fee';
        const rawSymbol = input.symbol?.trim() || (isCashOnly ? 'CASH' : '');
        const classified = classifyAsset(rawSymbol, input.name);
        let accountId = input.account_id;
        if (!accountId) {
            const acc = this.ensureAccount(input.account_name ?? '默认账户', input.platform ?? '通用', input.currency ?? classified.currency);
            accountId = acc.id;
        }
        const asset = this.upsertAsset({
            symbol: classified.symbol,
            name: input.name || (classified.symbol === 'CASH' ? '现金' : classified.symbol),
            asset_type: input.asset_type ?? classified.asset_type,
            market: classified.market,
            category: classified.category,
            sector: classified.sector,
            currency: input.currency ?? classified.currency,
        });
        const rawQty = Number(input.quantity ?? 0);
        const rawPrice = Number(input.price ?? 0);
        const rawFee = Math.abs(Number(input.fee ?? 0));
        let rawAmount = input.amount != null ? Math.abs(Number(input.amount)) : 0;
        if (rawAmount === 0 && rawQty !== 0 && rawPrice !== 0) {
            rawAmount = Math.abs(rawQty * rawPrice);
        }
        let quantity = Number.isFinite(rawQty) ? Math.abs(rawQty) : 0;
        let price = Number.isFinite(rawPrice) ? Math.abs(rawPrice) : 0;
        let amount = Number.isFinite(rawAmount) ? Math.abs(rawAmount) : 0;
        const fee = Number.isFinite(rawFee) ? rawFee : 0;
        if (price === 0 && quantity > 0 && amount > 0 && input.tx_type !== 'dividend') {
            price = amount / quantity;
        }
        if (quantity === 0 && price > 0 && amount > 0 && (input.tx_type === 'buy' || input.tx_type === 'sell' || input.tx_type === 'reinvest')) {
            quantity = amount / price;
        }
        const txDate = input.tx_date.trim();
        const fingerprint = computeTransactionFingerprint({
            account_id: accountId,
            symbol: asset.symbol,
            tx_type: input.tx_type,
            tx_date: txDate,
            quantity,
            price,
            amount,
            fee,
        });
        const existing = this.db
            .prepare('SELECT * FROM transactions WHERE fingerprint = ?')
            .get(fingerprint);
        if (existing) {
            return { transaction: this.rowToTransaction(existing), inserted: false };
        }
        const tx = {
            id: `tx_${randomUUID().slice(0, 12)}`,
            account_id: accountId,
            symbol: asset.symbol,
            name: input.name?.trim() || asset.name,
            asset_type: asset.asset_type,
            tx_type: input.tx_type,
            tx_date: txDate,
            quantity,
            price,
            amount,
            fee,
            currency: input.currency ?? asset.currency,
            note: input.note,
            source_batch_id: input.source_batch_id,
            fingerprint,
            created_at: nowIso(),
        };
        this.db
            .prepare(`
        INSERT INTO transactions (
          id, account_id, symbol, name, asset_type, tx_type, tx_date,
          quantity, price, amount, fee, currency, note, source_batch_id,
          fingerprint, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
            .run(tx.id, tx.account_id, tx.symbol, tx.name, tx.asset_type, tx.tx_type, tx.tx_date, tx.quantity, tx.price, tx.amount, tx.fee, tx.currency, tx.note ?? null, tx.source_batch_id ?? null, tx.fingerprint, tx.created_at);
        return { transaction: tx, inserted: true };
    }
    recordTransactionsBatch(inputs) {
        let inserted = 0;
        let skipped = 0;
        const transactions = [];
        this.db.exec('BEGIN IMMEDIATE;');
        try {
            for (const item of inputs) {
                const res = this.recordTransaction(item);
                if (res.inserted)
                    inserted += 1;
                else
                    skipped += 1;
                transactions.push(res.transaction);
            }
            this.db.exec('COMMIT;');
        }
        catch (err) {
            this.db.exec('ROLLBACK;');
            throw err;
        }
        return { inserted, skipped, transactions };
    }
    listTransactions(filters) {
        const clauses = [];
        const params = [];
        if (filters?.account_id) {
            clauses.push('account_id = ?');
            params.push(filters.account_id);
        }
        if (filters?.symbol) {
            clauses.push('symbol = ?');
            params.push(classifyAsset(filters.symbol).symbol);
        }
        if (filters?.tx_type) {
            clauses.push('tx_type = ?');
            params.push(filters.tx_type);
        }
        if (filters?.from) {
            clauses.push('tx_date >= ?');
            params.push(filters.from);
        }
        if (filters?.to) {
            clauses.push('tx_date <= ?');
            params.push(filters.to);
        }
        let sql = 'SELECT * FROM transactions';
        if (clauses.length > 0) {
            sql += ` WHERE ${clauses.join(' AND ')}`;
        }
        sql += ' ORDER BY tx_date ASC, created_at ASC';
        if (filters?.limit && filters.limit > 0) {
            sql += ' LIMIT ?';
            params.push(Math.floor(filters.limit));
        }
        const rows = this.db.prepare(sql).all(...params);
        return rows.map((r) => this.rowToTransaction(r));
    }
    // ==================== Snapshots ====================
    rowToSnapshot(r) {
        return {
            id: String(r.id),
            account_id: String(r.account_id),
            symbol: String(r.symbol),
            name: String(r.name),
            asset_type: String(r.asset_type),
            snapshot_date: String(r.snapshot_date),
            quantity: Number(r.quantity),
            cost_price: Number(r.cost_price),
            current_price: Number(r.current_price),
            market_value: Number(r.market_value),
            unrealized_pnl: Number(r.unrealized_pnl),
            daily_pnl: r.daily_pnl != null ? Number(r.daily_pnl) : undefined,
            source_batch_id: r.source_batch_id != null ? String(r.source_batch_id) : undefined,
            created_at: String(r.created_at),
        };
    }
    recordSnapshot(input) {
        const classified = classifyAsset(input.symbol, input.name);
        this.upsertAsset({
            symbol: classified.symbol,
            name: input.name || classified.symbol,
            asset_type: input.asset_type ?? classified.asset_type,
            market: classified.market,
            category: classified.category,
            sector: classified.sector,
            currency: classified.currency,
        });
        const existing = this.db
            .prepare('SELECT id FROM snapshots WHERE account_id = ? AND symbol = ? AND snapshot_date = ?')
            .get(input.account_id, classified.symbol, input.snapshot_date);
        const id = existing ? String(existing.id) : `snap_${randomUUID().slice(0, 12)}`;
        const created_at = nowIso();
        this.db
            .prepare(`
        INSERT INTO snapshots (
          id, account_id, symbol, name, asset_type, snapshot_date,
          quantity, cost_price, current_price, market_value, unrealized_pnl,
          daily_pnl, source_batch_id, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(account_id, symbol, snapshot_date) DO UPDATE SET
          name = excluded.name,
          asset_type = excluded.asset_type,
          quantity = excluded.quantity,
          cost_price = excluded.cost_price,
          current_price = excluded.current_price,
          market_value = excluded.market_value,
          unrealized_pnl = excluded.unrealized_pnl,
          daily_pnl = COALESCE(excluded.daily_pnl, snapshots.daily_pnl),
          source_batch_id = COALESCE(excluded.source_batch_id, snapshots.source_batch_id),
          created_at = excluded.created_at
      `)
            .run(id, input.account_id, classified.symbol, input.name || classified.symbol, input.asset_type ?? classified.asset_type, input.snapshot_date, Number(input.quantity ?? 0), Number(input.cost_price ?? 0), Number(input.current_price ?? 0), Number(input.market_value ?? 0), Number(input.unrealized_pnl ?? 0), input.daily_pnl != null ? Number(input.daily_pnl) : null, input.source_batch_id ?? null, created_at);
        return {
            snapshot: {
                ...input,
                id,
                symbol: classified.symbol,
                created_at,
            },
            inserted: !existing,
        };
    }
    listSnapshots(filters) {
        const clauses = [];
        const params = [];
        if (filters?.account_id) {
            clauses.push('account_id = ?');
            params.push(filters.account_id);
        }
        if (filters?.symbol) {
            clauses.push('symbol = ?');
            params.push(classifyAsset(filters.symbol).symbol);
        }
        if (filters?.from) {
            clauses.push('snapshot_date >= ?');
            params.push(filters.from);
        }
        if (filters?.to) {
            clauses.push('snapshot_date <= ?');
            params.push(filters.to);
        }
        let sql = 'SELECT * FROM snapshots';
        if (clauses.length > 0)
            sql += ` WHERE ${clauses.join(' AND ')}`;
        sql += ' ORDER BY snapshot_date ASC, symbol ASC';
        const rows = this.db.prepare(sql).all(...params);
        return rows.map((r) => this.rowToSnapshot(r));
    }
    listLatestSnapshots(accountId) {
        const params = [];
        const where = accountId ? 'WHERE s.account_id = ?' : '';
        if (accountId)
            params.push(accountId);
        const rows = this.db
            .prepare(`
        SELECT s.*
        FROM snapshots s
        INNER JOIN (
          SELECT account_id, symbol, MAX(snapshot_date) AS max_date
          FROM snapshots
          GROUP BY account_id, symbol
        ) latest
          ON s.account_id = latest.account_id
         AND s.symbol = latest.symbol
         AND s.snapshot_date = latest.max_date
        ${where}
        ORDER BY s.symbol ASC
      `)
            .all(...params);
        return rows.map((r) => this.rowToSnapshot(r));
    }
    // ==================== NAV Cache ====================
    upsertNavCache(entry) {
        const symbol = classifyAsset(entry.symbol).symbol;
        const updated_at = nowIso();
        this.db
            .prepare(`
        INSERT INTO nav_cache (symbol, price_date, price, prev_price, daily_change_pct, source, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(symbol) DO UPDATE SET
          price_date = CASE
            WHEN excluded.price_date >= nav_cache.price_date THEN excluded.price_date
            ELSE nav_cache.price_date
          END,
          price = CASE
            WHEN excluded.price_date >= nav_cache.price_date THEN excluded.price
            ELSE nav_cache.price
          END,
          prev_price = CASE
            WHEN excluded.price_date >= nav_cache.price_date THEN COALESCE(excluded.prev_price, nav_cache.prev_price)
            ELSE nav_cache.prev_price
          END,
          daily_change_pct = CASE
            WHEN excluded.price_date >= nav_cache.price_date THEN COALESCE(excluded.daily_change_pct, nav_cache.daily_change_pct)
            ELSE nav_cache.daily_change_pct
          END,
          source = CASE
            WHEN excluded.price_date >= nav_cache.price_date THEN excluded.source
            ELSE nav_cache.source
          END,
          updated_at = excluded.updated_at
      `)
            .run(symbol, entry.price_date, Number(entry.price), entry.prev_price != null ? Number(entry.prev_price) : null, entry.daily_change_pct != null ? Number(entry.daily_change_pct) : null, entry.source, updated_at);
        return {
            symbol,
            price_date: entry.price_date,
            price: Number(entry.price),
            prev_price: entry.prev_price,
            daily_change_pct: entry.daily_change_pct,
            source: entry.source,
            updated_at,
        };
    }
    getNavCacheMap() {
        const rows = this.db
            .prepare('SELECT symbol, price_date, price, prev_price, daily_change_pct, source, updated_at FROM nav_cache')
            .all();
        const map = new Map();
        for (const r of rows) {
            const entry = {
                symbol: String(r.symbol),
                price_date: String(r.price_date),
                price: Number(r.price),
                prev_price: r.prev_price != null ? Number(r.prev_price) : undefined,
                daily_change_pct: r.daily_change_pct != null ? Number(r.daily_change_pct) : undefined,
                source: String(r.source),
                updated_at: String(r.updated_at),
            };
            map.set(entry.symbol, entry);
        }
        return map;
    }
    // ==================== Fund Holdings ====================
    replaceFundHoldings(fundSymbol, reportDate, entries) {
        const normalizedFund = classifyAsset(fundSymbol).symbol;
        this.db.exec('BEGIN IMMEDIATE;');
        try {
            this.db
                .prepare('DELETE FROM fund_holdings WHERE fund_symbol = ? AND report_date = ?')
                .run(normalizedFund, reportDate);
            const stmt = this.db.prepare(`
        INSERT INTO fund_holdings (fund_symbol, report_date, stock_symbol, stock_name, sector, weight)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
            for (const e of entries) {
                const stockSym = classifyAsset(e.stock_symbol, e.stock_name).symbol;
                stmt.run(normalizedFund, reportDate, stockSym, e.stock_name.trim(), e.sector ?? null, Number(e.weight));
            }
            this.db.exec('COMMIT;');
            return entries.length;
        }
        catch (err) {
            this.db.exec('ROLLBACK;');
            throw err;
        }
    }
    listFundHoldings(fundSymbol) {
        let rows;
        if (fundSymbol) {
            const normalized = classifyAsset(fundSymbol).symbol;
            rows = this.db
                .prepare(`
          SELECT fh.*
          FROM fund_holdings fh
          INNER JOIN (
            SELECT fund_symbol, MAX(report_date) AS max_date
            FROM fund_holdings
            WHERE fund_symbol = ?
            GROUP BY fund_symbol
          ) latest
            ON fh.fund_symbol = latest.fund_symbol
           AND fh.report_date = latest.max_date
          ORDER BY fh.weight DESC
        `)
                .all(normalized);
        }
        else {
            rows = this.db
                .prepare(`
          SELECT fh.*
          FROM fund_holdings fh
          INNER JOIN (
            SELECT fund_symbol, MAX(report_date) AS max_date
            FROM fund_holdings
            GROUP BY fund_symbol
          ) latest
            ON fh.fund_symbol = latest.fund_symbol
           AND fh.report_date = latest.max_date
          ORDER BY fh.fund_symbol ASC, fh.weight DESC
        `)
                .all();
        }
        return rows.map((r) => ({
            id: Number(r.id),
            fund_symbol: String(r.fund_symbol),
            report_date: String(r.report_date),
            stock_symbol: String(r.stock_symbol),
            stock_name: String(r.stock_name),
            sector: r.sector != null ? String(r.sector) : undefined,
            weight: Number(r.weight),
        }));
    }
    // ==================== Import Batches ====================
    rowToBatch(r) {
        return {
            id: String(r.id),
            source_type: String(r.source_type),
            platform: String(r.platform),
            filename: r.filename != null ? String(r.filename) : undefined,
            category: r.category != null ? String(r.category) : undefined,
            file_hash: String(r.file_hash),
            archive_path: r.archive_path != null ? String(r.archive_path) : undefined,
            row_count: Number(r.row_count),
            inserted_count: Number(r.inserted_count),
            skipped_count: Number(r.skipped_count),
            summary: r.summary != null ? String(r.summary) : undefined,
            created_at: String(r.created_at),
        };
    }
    findImportBatchByHash(fileHash) {
        const r = this.db
            .prepare('SELECT * FROM import_batches WHERE file_hash = ?')
            .get(fileHash);
        return r ? this.rowToBatch(r) : null;
    }
    getImportBatch(id) {
        const r = this.db
            .prepare('SELECT * FROM import_batches WHERE id = ?')
            .get(id);
        return r ? this.rowToBatch(r) : null;
    }
    insertImportBatch(batch) {
        const existing = this.findImportBatchByHash(batch.file_hash);
        if (existing) {
            // Update counts/summary/category if new data was attached to an existing batch
            const nextRowCount = Math.max(existing.row_count, batch.row_count);
            const nextInserted = existing.inserted_count + batch.inserted_count;
            const nextSkipped = existing.skipped_count + batch.skipped_count;
            const nextSummary = batch.summary ?? existing.summary;
            const nextCategory = batch.category ?? existing.category;
            const nextArchive = batch.archive_path ?? existing.archive_path;
            this.db
                .prepare(`
          UPDATE import_batches
          SET row_count = ?, inserted_count = ?, skipped_count = ?, summary = ?, category = ?, archive_path = ?
          WHERE id = ?
        `)
                .run(nextRowCount, nextInserted, nextSkipped, nextSummary ?? null, nextCategory ?? null, nextArchive ?? null, existing.id);
            return this.getImportBatch(existing.id) ?? existing;
        }
        const record = {
            id: batch.id ?? `bat_${randomUUID().slice(0, 12)}`,
            source_type: batch.source_type,
            platform: batch.platform,
            filename: batch.filename,
            category: batch.category,
            file_hash: batch.file_hash,
            archive_path: batch.archive_path,
            row_count: batch.row_count,
            inserted_count: batch.inserted_count,
            skipped_count: batch.skipped_count,
            summary: batch.summary,
            created_at: batch.created_at ?? nowIso(),
        };
        this.db
            .prepare(`
        INSERT INTO import_batches (
          id, source_type, platform, filename, category, file_hash,
          archive_path, row_count, inserted_count, skipped_count, summary, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
            .run(record.id, record.source_type, record.platform, record.filename ?? null, record.category ?? null, record.file_hash, record.archive_path ?? null, record.row_count, record.inserted_count, record.skipped_count, record.summary ?? null, record.created_at);
        return record;
    }
    listImportBatches(arg = 50) {
        if (typeof arg === 'number') {
            const rows = this.db
                .prepare('SELECT * FROM import_batches ORDER BY created_at DESC LIMIT ?')
                .all(Math.max(1, Math.floor(arg)));
            return rows.map((r) => this.rowToBatch(r));
        }
        const clauses = [];
        const params = [];
        if (arg.source_type) {
            clauses.push('source_type = ?');
            params.push(arg.source_type);
        }
        if (arg.category) {
            clauses.push('category = ?');
            params.push(arg.category);
        }
        const limit = Math.max(1, Math.floor(arg.limit ?? 100));
        let sql = 'SELECT * FROM import_batches';
        if (clauses.length > 0)
            sql += ` WHERE ${clauses.join(' AND ')}`;
        sql += ' ORDER BY created_at DESC LIMIT ?';
        params.push(limit);
        const rows = this.db.prepare(sql).all(...params);
        return rows.map((r) => this.rowToBatch(r));
    }
    deleteImportBatch(batchId) {
        let archiveToConsider;
        let deletedTransactions = 0;
        let deletedSnapshots = 0;
        let found = false;
        this.db.exec('BEGIN IMMEDIATE;');
        try {
            const existing = this.db
                .prepare('SELECT id, archive_path FROM import_batches WHERE id = ?')
                .get(batchId);
            if (!existing) {
                this.db.exec('COMMIT;');
                return {
                    ok: false,
                    batch_id: batchId,
                    deleted_transactions: 0,
                    deleted_snapshots: 0,
                    deleted_file: false,
                };
            }
            found = true;
            archiveToConsider = existing.archive_path != null ? String(existing.archive_path) : undefined;
            const txRes = this.db
                .prepare('DELETE FROM transactions WHERE source_batch_id = ?')
                .run(batchId);
            deletedTransactions = Number(txRes.changes ?? 0);
            const snapRes = this.db
                .prepare('DELETE FROM snapshots WHERE source_batch_id = ?')
                .run(batchId);
            deletedSnapshots = Number(snapRes.changes ?? 0);
            this.db.prepare('DELETE FROM import_batches WHERE id = ?').run(batchId);
            if (archiveToConsider) {
                const refRow = this.db
                    .prepare('SELECT COUNT(*) AS cnt FROM import_batches WHERE archive_path = ?')
                    .get(archiveToConsider);
                if (Number(refRow?.cnt ?? 0) > 0) {
                    archiveToConsider = undefined;
                }
            }
            this.db.exec('COMMIT;');
        }
        catch (err) {
            this.db.exec('ROLLBACK;');
            throw err;
        }
        let deletedFile = false;
        if (found && archiveToConsider) {
            const screenshotsRoot = path.resolve(this.getScreenshotsDir());
            const resolvedTarget = path.resolve(archiveToConsider);
            const rel = path.relative(screenshotsRoot, resolvedTarget);
            const isStrictlyInside = rel.length > 0 && !rel.startsWith('..') && !path.isAbsolute(rel);
            if (isStrictlyInside) {
                try {
                    fs.unlinkSync(resolvedTarget);
                    deletedFile = true;
                }
                catch (err) {
                    const code = err?.code;
                    if (code !== 'ENOENT') {
                        throw err;
                    }
                }
            }
        }
        return {
            ok: true,
            batch_id: batchId,
            deleted_transactions: deletedTransactions,
            deleted_snapshots: deletedSnapshots,
            deleted_file: deletedFile,
        };
    }
    recordSnapshotsBatch(items, batchMeta) {
        const today = new Date().toISOString().slice(0, 10);
        const platform = batchMeta?.platform?.trim() || '持仓录入';
        const defaultAccountName = batchMeta?.account_name?.trim() || `${platform}账户`;
        const batchId = `bat_hold_${randomUUID().slice(0, 12)}`;
        const fileHash = createHash('sha256')
            .update(`${batchId}|${nowIso()}|${JSON.stringify(items)}`, 'utf8')
            .digest('hex');
        let insertedSnapshots = 0;
        this.db.exec('BEGIN IMMEDIATE;');
        try {
            for (const item of items) {
                if (!item.symbol || !item.symbol.trim())
                    continue;
                const classified = classifyAsset(item.symbol, item.name);
                const accountId = item.account_id ??
                    this.ensureAccount(item.account_name ?? defaultAccountName, item.platform ?? platform, classified.currency).id;
                const snapshotDate = item.snapshot_date?.trim() || today;
                const quantity = Number.isFinite(Number(item.quantity)) ? Number(item.quantity) : 0;
                let costPrice = 0;
                if (item.cost_price != null && Number.isFinite(Number(item.cost_price))) {
                    costPrice = Number(item.cost_price);
                }
                else if (item.total_cost != null &&
                    Number.isFinite(Number(item.total_cost)) &&
                    quantity > 0) {
                    costPrice = Number(item.total_cost) / quantity;
                }
                const hasValidCurrentPrice = item.current_price != null &&
                    Number.isFinite(Number(item.current_price)) &&
                    Number(item.current_price) > 0;
                const currentPrice = hasValidCurrentPrice ? Number(item.current_price) : costPrice;
                const marketValue = quantity * currentPrice;
                const unrealizedPnl = quantity * (currentPrice - costPrice);
                const res = this.recordSnapshot({
                    account_id: accountId,
                    symbol: classified.symbol,
                    name: item.name?.trim() || classified.symbol,
                    asset_type: item.asset_type ?? classified.asset_type,
                    snapshot_date: snapshotDate,
                    quantity,
                    cost_price: costPrice,
                    current_price: currentPrice,
                    market_value: marketValue,
                    unrealized_pnl: unrealizedPnl,
                    source_batch_id: batchId,
                });
                if (res.inserted)
                    insertedSnapshots += 1;
                if (hasValidCurrentPrice) {
                    this.upsertNavCache({
                        symbol: classified.symbol,
                        price_date: snapshotDate,
                        price: currentPrice,
                        source: batchMeta?.source_type ?? 'manual',
                    });
                }
            }
            const batch = this.insertImportBatch({
                id: batchId,
                source_type: batchMeta?.source_type ?? 'manual',
                platform,
                category: 'holdings_snapshot',
                file_hash: fileHash,
                row_count: items.length,
                inserted_count: insertedSnapshots,
                skipped_count: Math.max(0, items.length - insertedSnapshots),
                summary: batchMeta?.summary ?? `录入基准持仓：新增 ${insertedSnapshots} 条`,
            });
            this.db.exec('COMMIT;');
            return { batch, inserted_snapshots: insertedSnapshots };
        }
        catch (err) {
            this.db.exec('ROLLBACK;');
            throw err;
        }
    }
    seedDemoPortfolio() {
        const batchId = 'bat_demo_sample';
        const fileHash = 'demo_sample_v1';
        if (this.getImportBatch(batchId) || this.findImportBatchByHash(fileHash)) {
            return {
                ok: true,
                batch_id: batchId,
                inserted_tx: 0,
                inserted_snapshots: 0,
                deduplicated: true,
            };
        }
        const daysAgo = (n) => {
            const d = new Date();
            d.setDate(d.getDate() - n);
            return d.toISOString().slice(0, 10);
        };
        let insertedTx = 0;
        let insertedSnapshots = 0;
        this.db.exec('BEGIN IMMEDIATE;');
        try {
            const acc = this.ensureAccount('演示账本', '示例数据', 'CNY', '用于快速体验看板的示例数据');
            this.upsertAsset({
                symbol: '600519',
                name: '贵州茅台',
                asset_type: 'a_stock',
                market: 'CN',
                sector: '食品饮料',
                currency: 'CNY',
            });
            this.upsertAsset({
                symbol: '510300',
                name: '沪深300ETF',
                asset_type: 'etf',
                market: 'CN',
                sector: '宽基指数',
                currency: 'CNY',
            });
            this.upsertAsset({
                symbol: '110011',
                name: '易方达优质精选混合',
                asset_type: 'otc_fund',
                market: 'OTC',
                category: 'hybrid',
                currency: 'CNY',
            });
            const demoTxs = [
                {
                    account_id: acc.id,
                    symbol: 'CASH',
                    name: '现金',
                    tx_type: 'deposit',
                    tx_date: daysAgo(60),
                    amount: 250000,
                    note: '示例银证转入',
                    source_batch_id: batchId,
                },
                {
                    account_id: acc.id,
                    symbol: '600519',
                    name: '贵州茅台',
                    asset_type: 'a_stock',
                    tx_type: 'buy',
                    tx_date: daysAgo(55),
                    quantity: 100,
                    price: 1520.0,
                    amount: 152000,
                    fee: 25,
                    note: '示例建仓',
                    source_batch_id: batchId,
                },
                {
                    account_id: acc.id,
                    symbol: '510300',
                    name: '沪深300ETF',
                    asset_type: 'etf',
                    tx_type: 'buy',
                    tx_date: daysAgo(50),
                    quantity: 10000,
                    price: 3.85,
                    amount: 38500,
                    fee: 10,
                    note: '示例定投',
                    source_batch_id: batchId,
                },
                {
                    account_id: acc.id,
                    symbol: '110011',
                    name: '易方达优质精选混合',
                    asset_type: 'otc_fund',
                    tx_type: 'buy',
                    tx_date: daysAgo(42),
                    quantity: 5000,
                    price: 5.2,
                    amount: 26000,
                    fee: 15,
                    note: '示例申购',
                    source_batch_id: batchId,
                },
                {
                    account_id: acc.id,
                    symbol: '510300',
                    name: '沪深300ETF',
                    asset_type: 'etf',
                    tx_type: 'buy',
                    tx_date: daysAgo(28),
                    quantity: 5000,
                    price: 3.72,
                    amount: 18600,
                    fee: 5,
                    note: '示例逢低加仓',
                    source_batch_id: batchId,
                },
                {
                    account_id: acc.id,
                    symbol: '600519',
                    name: '贵州茅台',
                    asset_type: 'a_stock',
                    tx_type: 'dividend',
                    tx_date: daysAgo(20),
                    amount: 2380,
                    note: '示例现金分红',
                    source_batch_id: batchId,
                },
                {
                    account_id: acc.id,
                    symbol: '110011',
                    name: '易方达优质精选混合',
                    asset_type: 'otc_fund',
                    tx_type: 'buy',
                    tx_date: daysAgo(12),
                    quantity: 2000,
                    price: 5.05,
                    amount: 10100,
                    fee: 6,
                    note: '示例加仓',
                    source_batch_id: batchId,
                },
                {
                    account_id: acc.id,
                    symbol: '510300',
                    name: '沪深300ETF',
                    asset_type: 'etf',
                    tx_type: 'sell',
                    tx_date: daysAgo(5),
                    quantity: 3000,
                    price: 3.98,
                    amount: 11940,
                    fee: 5,
                    note: '示例止盈减仓',
                    source_batch_id: batchId,
                },
            ];
            for (const tx of demoTxs) {
                const res = this.recordTransaction(tx);
                if (res.inserted)
                    insertedTx += 1;
            }
            const dailyPnls = [
                { daysBack: 12, pnl: 1250, totalAssets: 252400 },
                { daysBack: 11, pnl: -680, totalAssets: 251720 },
                { daysBack: 10, pnl: 1920, totalAssets: 253640 },
                { daysBack: 9, pnl: 540, totalAssets: 254180 },
                { daysBack: 8, pnl: -1430, totalAssets: 252750 },
                { daysBack: 7, pnl: 860, totalAssets: 253610 },
                { daysBack: 5, pnl: 2150, totalAssets: 255760 },
                { daysBack: 4, pnl: -920, totalAssets: 254840 },
                { daysBack: 3, pnl: 1680, totalAssets: 256520 },
                { daysBack: 2, pnl: 1140, totalAssets: 257660 },
                { daysBack: 1, pnl: -490, totalAssets: 257170 },
                { daysBack: 0, pnl: 2310, totalAssets: 259480 },
            ];
            for (const dp of dailyPnls) {
                const res = this.recordSnapshot({
                    account_id: acc.id,
                    symbol: 'TOTAL',
                    name: '账户总资产',
                    asset_type: 'cash',
                    snapshot_date: daysAgo(dp.daysBack),
                    quantity: 1,
                    cost_price: 0,
                    current_price: dp.totalAssets,
                    market_value: dp.totalAssets,
                    unrealized_pnl: 0,
                    daily_pnl: dp.pnl,
                    source_batch_id: batchId,
                });
                if (res.inserted)
                    insertedSnapshots += 1;
            }
            const today = daysAgo(0);
            this.upsertNavCache({
                symbol: '600519',
                price_date: today,
                price: 1585.5,
                prev_price: 1562.0,
                daily_change_pct: Number((((1585.5 - 1562.0) / 1562.0) * 100).toFixed(2)),
                source: 'demo',
            });
            this.upsertNavCache({
                symbol: '510300',
                price_date: today,
                price: 4.02,
                prev_price: 3.97,
                daily_change_pct: Number((((4.02 - 3.97) / 3.97) * 100).toFixed(2)),
                source: 'demo',
            });
            this.upsertNavCache({
                symbol: '110011',
                price_date: today,
                price: 5.38,
                prev_price: 5.42,
                daily_change_pct: Number((((5.38 - 5.42) / 5.42) * 100).toFixed(2)),
                source: 'demo',
            });
            this.insertImportBatch({
                id: batchId,
                source_type: 'manual',
                platform: '示例数据',
                category: 'holdings_snapshot',
                file_hash: fileHash,
                row_count: insertedTx + insertedSnapshots,
                inserted_count: insertedTx + insertedSnapshots,
                skipped_count: 0,
                summary: `演示账本示例数据：交易 ${insertedTx} 条，收益快照 ${insertedSnapshots} 条（可随时一键清除）`,
            });
            this.db.exec('COMMIT;');
            return {
                ok: true,
                batch_id: batchId,
                inserted_tx: insertedTx,
                inserted_snapshots: insertedSnapshots,
                deduplicated: false,
            };
        }
        catch (err) {
            this.db.exec('ROLLBACK;');
            throw err;
        }
    }
    // ==================== Review Notes ====================
    saveReviewNote(input) {
        const note = {
            id: `note_${randomUUID().slice(0, 12)}`,
            period: input.period.trim(),
            title: input.title.trim(),
            content: input.content,
            tags: input.tags,
            created_at: nowIso(),
        };
        this.db
            .prepare('INSERT INTO review_notes (id, period, title, content, tags_json, created_at) VALUES (?, ?, ?, ?, ?, ?)')
            .run(note.id, note.period, note.title, note.content, note.tags ? JSON.stringify(note.tags) : null, note.created_at);
        return note;
    }
    listReviewNotes(period) {
        let rows;
        if (period) {
            rows = this.db
                .prepare('SELECT * FROM review_notes WHERE period = ? ORDER BY created_at DESC')
                .all(period.trim());
        }
        else {
            rows = this.db
                .prepare('SELECT * FROM review_notes ORDER BY created_at DESC')
                .all();
        }
        return rows.map((r) => ({
            id: String(r.id),
            period: String(r.period),
            title: String(r.title),
            content: String(r.content),
            tags: r.tags_json ? JSON.parse(String(r.tags_json)) : undefined,
            created_at: String(r.created_at),
        }));
    }
}
//# sourceMappingURL=db.js.map