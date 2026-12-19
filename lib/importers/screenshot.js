/**
 * 投股基 (dsh-touguji) — 截图归档与结构化提取导入器
 * 支持本地文件路径与 Base64 Data URL，按 YYYY-MM/<category>/<hash16>.<ext> 自动分类归档
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { classifyAsset, classifyScreenshot, SCREENSHOT_CATEGORY_LABELS } from '../classifier.js';
function detectImageExtension(buf, mime, filename) {
    const lowerMime = (mime ?? '').toLowerCase();
    if (lowerMime.includes('png'))
        return 'png';
    if (lowerMime.includes('jpeg') || lowerMime.includes('jpg'))
        return 'jpg';
    if (lowerMime.includes('webp'))
        return 'webp';
    if (lowerMime.includes('gif'))
        return 'gif';
    // Magic bytes detection
    if (buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
        return 'png';
    }
    if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
        return 'jpg';
    }
    if (buf.length >= 12 &&
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WEBP') {
        return 'webp';
    }
    if (buf.length >= 6) {
        const head = buf.subarray(0, 6).toString('ascii');
        if (head === 'GIF87a' || head === 'GIF89a')
            return 'gif';
    }
    if (filename) {
        const ext = path.extname(filename).replace(/^\./, '').toLowerCase();
        if (ext === 'png' || ext === 'jpg' || ext === 'jpeg' || ext === 'webp' || ext === 'gif') {
            return ext === 'jpeg' ? 'jpg' : ext;
        }
    }
    return 'bin';
}
function readImageBytes(input) {
    if (input.file_path) {
        const bytes = fs.readFileSync(input.file_path);
        return {
            bytes,
            filename: input.filename ?? path.basename(input.file_path),
        };
    }
    if (input.data_url) {
        const raw = input.data_url.trim();
        const dataUrlMatch = raw.match(/^data:([^;,]+)?(?:;base64)?,(.*)$/s);
        if (dataUrlMatch) {
            const mime = dataUrlMatch[1];
            const base64Body = dataUrlMatch[2].replace(/\s+/g, '');
            return {
                bytes: Buffer.from(base64Body, 'base64'),
                mime,
                filename: input.filename,
            };
        }
        // Raw base64 fallback
        const cleanB64 = raw.replace(/\s+/g, '');
        return {
            bytes: Buffer.from(cleanB64, 'base64'),
            filename: input.filename,
        };
    }
    throw new Error('截图导入需要提供 file_path 或 data_url');
}
function todayIsoDate() {
    return new Date().toISOString().slice(0, 10);
}
export function importScreenshot(db, input) {
    const warnings = [];
    const hasHoldings = Boolean(input.holdings && input.holdings.length > 0);
    const hasTransactions = Boolean(input.transactions && input.transactions.length > 0);
    const hasDailyPnl = Boolean(input.daily_pnl && input.daily_pnl.length > 0);
    const hasAnyStructured = hasHoldings || hasTransactions || hasDailyPnl;
    const hasImageBytes = Boolean(input.file_path || input.data_url);
    if (!hasImageBytes && !hasAnyStructured) {
        throw new Error('截图导入需要提供 file_path / data_url，或至少提供 holdings / transactions / daily_pnl 结构化数据');
    }
    let bytes;
    let mime;
    let filename = input.filename;
    let fileHash;
    if (hasImageBytes) {
        const read = readImageBytes(input);
        bytes = read.bytes;
        mime = read.mime;
        filename = read.filename;
        fileHash = createHash('sha256').update(bytes).digest('hex');
    }
    else {
        const payload = JSON.stringify({
            platform: input.platform ?? '',
            snapshot_date: input.snapshot_date ?? '',
            holdings: input.holdings ?? [],
            transactions: input.transactions ?? [],
            daily_pnl: input.daily_pnl ?? [],
        });
        fileHash = createHash('sha256').update(payload, 'utf8').digest('hex');
    }
    const hash16 = fileHash.slice(0, 16);
    const category = input.category ??
        classifyScreenshot(input.hint_text, filename, {
            hasHoldings,
            hasTransactions,
            hasDailyPnl,
        });
    const existingBatch = db.findImportBatchByHash(fileHash);
    if (existingBatch && !hasAnyStructured) {
        return {
            batch: existingBatch,
            deduplicated: true,
            category: existingBatch.category ?? category,
            archive_path: existingBatch.archive_path ?? '',
            inserted_tx: 0,
            skipped_tx: 0,
            inserted_snapshots: 0,
            warnings: ['相同截图已归档过，未提供新的结构化提取数据，已跳过重复导入'],
        };
    }
    const snapshotDate = input.snapshot_date?.trim() || todayIsoDate();
    const ym = snapshotDate.slice(0, 7);
    let archivePath = existingBatch?.archive_path ?? '';
    if (bytes) {
        if (!archivePath || !fs.existsSync(archivePath)) {
            const ext = detectImageExtension(bytes, mime, filename);
            const archiveDir = path.join(db.getScreenshotsDir(), ym, category);
            fs.mkdirSync(archiveDir, { recursive: true });
            archivePath = path.join(archiveDir, `${hash16}.${ext}`);
            // Never overwrite existing identical hash archive
            if (!fs.existsSync(archivePath)) {
                fs.writeFileSync(archivePath, bytes);
            }
        }
    }
    else if (!archivePath) {
        warnings.push('未提供原始图片路径或 data_url，仅保存结构化识别数据并完成分类入库');
    }
    const platform = input.platform?.trim() || existingBatch?.platform || '截图导入';
    const account = input.account_id
        ? undefined
        : db.ensureAccount(input.account_name ?? `${platform}账户`, platform);
    const accountId = input.account_id ?? account.id;
    const batchId = existingBatch?.id ?? `bat_${fileHash.slice(0, 12)}`;
    // 1. Ingest holdings snapshots + update nav_cache when current_price > 0
    let insertedSnapshots = 0;
    if (input.holdings && input.holdings.length > 0) {
        for (const h of input.holdings) {
            if (!h.symbol || !h.symbol.trim()) {
                warnings.push('跳过一条缺少代码的持仓提取记录');
                continue;
            }
            const classified = classifyAsset(h.symbol, h.name);
            const quantity = Number(h.quantity ?? 0);
            const costPrice = Number(h.cost_price ?? 0);
            const currentPrice = Number(h.current_price ?? 0);
            const marketValue = h.market_value != null
                ? Number(h.market_value)
                : quantity > 0 && currentPrice > 0
                    ? quantity * currentPrice
                    : 0;
            const unrealizedPnl = h.unrealized_pnl != null
                ? Number(h.unrealized_pnl)
                : marketValue > 0 && quantity > 0 && costPrice > 0
                    ? marketValue - quantity * costPrice
                    : 0;
            const snapRes = db.recordSnapshot({
                account_id: accountId,
                symbol: classified.symbol,
                name: h.name?.trim() || classified.symbol,
                asset_type: h.asset_type ?? classified.asset_type,
                snapshot_date: snapshotDate,
                quantity,
                cost_price: costPrice,
                current_price: currentPrice,
                market_value: marketValue,
                unrealized_pnl: unrealizedPnl,
                daily_pnl: h.daily_pnl,
                source_batch_id: batchId,
            });
            if (snapRes.inserted)
                insertedSnapshots += 1;
            if (currentPrice > 0) {
                db.upsertNavCache({
                    symbol: classified.symbol,
                    price_date: snapshotDate,
                    price: currentPrice,
                    source: 'screenshot',
                });
            }
        }
    }
    // 2. Ingest daily_pnl extracts as TOTAL pseudo-snapshots for calendar / curve
    if (input.daily_pnl && input.daily_pnl.length > 0) {
        for (const d of input.daily_pnl) {
            const dateStr = d.date?.trim();
            if (!dateStr) {
                warnings.push('跳过一条缺少日期的每日盈亏记录');
                continue;
            }
            const snapRes = db.recordSnapshot({
                account_id: accountId,
                symbol: 'TOTAL',
                name: '账户总资产',
                asset_type: 'cash',
                snapshot_date: dateStr,
                quantity: 1,
                cost_price: 0,
                current_price: Number(d.total_assets ?? 0),
                market_value: Number(d.total_assets ?? 0),
                unrealized_pnl: 0,
                daily_pnl: Number(d.daily_pnl ?? 0),
                source_batch_id: batchId,
            });
            if (snapRes.inserted)
                insertedSnapshots += 1;
        }
    }
    // 3. Ingest transactions
    let insertedTx = 0;
    let skippedTx = 0;
    if (input.transactions && input.transactions.length > 0) {
        const txs = input.transactions.map((tx) => ({
            ...tx,
            account_id: tx.account_id ?? accountId,
            platform: tx.platform ?? platform,
            source_batch_id: batchId,
        }));
        const txRes = db.recordTransactionsBatch(txs);
        insertedTx = txRes.inserted;
        skippedTx = txRes.skipped;
    }
    const label = SCREENSHOT_CATEGORY_LABELS[category] ?? category;
    const rowCount = (input.holdings?.length ?? 0) +
        (input.transactions?.length ?? 0) +
        (input.daily_pnl?.length ?? 0);
    const summary = input.summary ??
        `截图归档 [${label}]：新增快照 ${insertedSnapshots} 条，新增交易 ${insertedTx} 条，跳过重复 ${skippedTx} 条`;
    const batch = db.insertImportBatch({
        id: batchId,
        source_type: 'screenshot',
        platform,
        filename,
        category,
        file_hash: fileHash,
        archive_path: archivePath || undefined,
        row_count: rowCount,
        inserted_count: insertedSnapshots + insertedTx,
        skipped_count: skippedTx,
        summary,
    });
    return {
        batch,
        deduplicated: false,
        category,
        archive_path: archivePath,
        inserted_tx: insertedTx,
        skipped_tx: skippedTx,
        inserted_snapshots: insertedSnapshots,
        warnings,
    };
}
//# sourceMappingURL=screenshot.js.map