/**
 * 投股基 (dsh-touguji) — 多平台 CSV / TSV / JSON / 粘贴文本导入器
 * 支持 UTF-8 / GB18030 自动解码、中英文表头模糊匹配、幂等去重
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { classifyAsset } from '../classifier.js';
import { computeTransactionFingerprint } from '../db.js';
const XLSX_WARNING = '检测到二进制 .xlsx 文件，请在 Excel 中 Ctrl+A 复制表格后直接 Ctrl+V 粘贴，或另存为 CSV 后上传';
function isXlsxBuffer(buf) {
    return buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04;
}
/**
 * 将 Buffer 解码为字符串：优先剥离 UTF-8 BOM 并严格校验 UTF-8，失败则回退到 GB18030
 */
export function decodeBuffer(buf) {
    let slice = buf;
    if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
        slice = buf.subarray(3);
        const text = new TextDecoder('utf-8', { fatal: false }).decode(slice);
        return { text, encoding: 'utf-8-bom' };
    }
    try {
        const decoder = new TextDecoder('utf-8', { fatal: true });
        return { text: decoder.decode(slice), encoding: 'utf-8' };
    }
    catch {
        const decoder = new TextDecoder('gb18030');
        return { text: decoder.decode(slice), encoding: 'gb18030' };
    }
}
/**
 * 清洗数字字符串：移除千分位逗号、货币符号、空白与常见后缀
 */
export function parseNumber(raw) {
    if (typeof raw === 'number') {
        return Number.isFinite(raw) ? raw : 0;
    }
    if (raw == null)
        return 0;
    const s = String(raw)
        .trim()
        .replace(/[,，\s]/g, '')
        .replace(/[¥￥$€£HKDUSCNY]/gi, '')
        .replace(/元|份|股/g, '');
    if (!s || s === '-' || s === '--' || s === 'N/A')
        return 0;
    const n = Number(s);
    return Number.isFinite(n) ? n : 0;
}
/**
 * 解析常见日期格式为 YYYY-MM-DD（支持 YYYY-MM-DD, YYYY/MM/DD, YYYYMMDD, 带时间戳）
 */
export function parseDate(raw) {
    if (raw == null)
        return null;
    const s = String(raw).trim();
    if (!s)
        return null;
    // YYYY-MM-DD or YYYY/MM/DD or YYYY.MM.DD
    const sepMatch = s.match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
    if (sepMatch) {
        const [, y, m, d] = sepMatch;
        return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
    }
    // YYYYMMDD
    const compactMatch = s.match(/^(\d{4})(\d{2})(\d{2})/);
    if (compactMatch) {
        const [, y, m, d] = compactMatch;
        return `${y}-${m}-${d}`;
    }
    // Chinese date: YYYY年MM月DD日
    const cnMatch = s.match(/(\d{4})年(\d{1,2})月(\d{1,2})日/);
    if (cnMatch) {
        const [, y, m, d] = cnMatch;
        return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
    }
    return null;
}
/**
 * 映射中英文交易操作字符串到标准 TxType
 */
export function mapTxType(raw) {
    if (raw == null)
        return null;
    const s = String(raw).trim().toLowerCase();
    if (!s)
        return null;
    // Exact English matches first
    if (s === 'buy' ||
        s === 'sell' ||
        s === 'dividend' ||
        s === 'reinvest' ||
        s === 'deposit' ||
        s === 'withdraw' ||
        s === 'fee' ||
        s === 'split' ||
        s === 'bonus_share') {
        return s;
    }
    if (/(红利再投|分红再投|reinvest)/.test(s))
        return 'reinvest';
    if (/(送股|转增|红股|bonus)/.test(s))
        return 'bonus_share';
    if (/(拆分|折算|split)/.test(s))
        return 'split';
    if (/(银证转入|转入|入金|存款|充值|deposit)/.test(s))
        return 'deposit';
    if (/(银证转出|转出|出金|提现|withdraw)/.test(s))
        return 'withdraw';
    if (/(分红|红利|派息|利息|dividend|interest)/.test(s))
        return 'dividend';
    if (/(买入|证券买入|申购|定投|认购|建仓|加仓|buy|purchase|subscribe)/.test(s))
        return 'buy';
    if (/(卖出|证券卖出|赎回|减仓|清仓|sell|redeem)/.test(s))
        return 'sell';
    if (/(手续费|佣金|扣费|管理费|托管费|印花税|fee|commission|tax)/.test(s))
        return 'fee';
    return null;
}
const HEADER_ALIASES = {
    symbol: ['证券代码', '基金代码', '股票代码', '代码', '产品代码', '标的', 'symbol', 'code', 'ticker'],
    name: ['证券名称', '基金名称', '股票名称', '简称', '名称', '产品名称', 'name'],
    tx_date: ['成交日期', '交易日期', '发生日期', '确认日期', '交割日期', '日期', '时间', 'date', 'tx_date'],
    tx_type: ['操作', '买卖标志', '交易类型', '业务名称', '业务类型', '方向', '类型', '买卖', 'type', 'tx_type', 'action', 'side'],
    quantity: ['成交数量', '确认份额', '发生数量', '份额', '数量', '股数', 'quantity', 'qty', 'shares', 'volume'],
    price: ['成交均价', '成交价格', '确认净值', '单位净值', '净值', '价格', '单价', '均价', 'price', 'nav'],
    amount: ['成交金额', '发生金额', '确认金额', '交易金额', '金额', '总金额', 'amount', 'total'],
    fee: ['手续费', '佣金', '交易费用', '费用', '净佣金', 'fee', 'commission'],
    stamp_tax: ['印花税', '税费', 'stamp_tax', 'tax'],
    other_fee: ['其他杂费', '过户费', '杂费', '规费', '经手费', '证管费', 'other_fee'],
    currency: ['币种', '货币', 'currency'],
    note: ['备注', '说明', '摘要', 'note', 'memo', 'remark'],
};
function matchHeaderKey(header) {
    const norm = header
        .trim()
        .toLowerCase()
        .replace(/[\s()（）[\]【】:：]/g, '');
    if (!norm)
        return null;
    // Exact match first
    for (const [key, aliases] of Object.entries(HEADER_ALIASES)) {
        for (const alias of aliases) {
            if (norm === alias.toLowerCase())
                return key;
        }
    }
    // Substring match fallback
    for (const [key, aliases] of Object.entries(HEADER_ALIASES)) {
        for (const alias of aliases) {
            if (alias.length >= 2 && norm.includes(alias.toLowerCase()))
                return key;
        }
    }
    return null;
}
function detectPlatform(headers, rawText, explicit) {
    if (explicit && explicit.trim())
        return explicit.trim();
    const h = headers.join(' ');
    const sample = rawText.slice(0, 2000);
    if (h.includes('合同编号') && (h.includes('发生金额') || h.includes('证券代码'))) {
        if (sample.includes('同花顺') || h.includes('交易市场'))
            return '同花顺';
        if (h.includes('成交均价') || h.includes('买卖标志'))
            return '东方财富';
        return '同花顺';
    }
    if (h.includes('买卖标志') || sample.includes('东方财富'))
        return '东方财富';
    if (h.includes('基金代码') && (h.includes('确认份额') || h.includes('确认净值') || sample.includes('天天基金'))) {
        return '天天基金';
    }
    if (sample.includes('支付宝') || sample.includes('蚂蚁财富'))
        return '支付宝';
    if (sample.includes('同花顺'))
        return '同花顺';
    return '通用';
}
/**
 * 解析带双引号转义的 CSV / TSV 行
 */
function parseDelimitedLine(line, delimiter) {
    const fields = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (inQuotes) {
            if (ch === '"') {
                if (i + 1 < line.length && line[i + 1] === '"') {
                    current += '"';
                    i += 1;
                }
                else {
                    inQuotes = false;
                }
            }
            else {
                current += ch;
            }
        }
        else if (ch === '"') {
            inQuotes = true;
        }
        else if (ch === delimiter) {
            fields.push(current.trim());
            current = '';
        }
        else {
            current += ch;
        }
    }
    fields.push(current.trim());
    return fields;
}
function splitRow(line, delimiter) {
    if (delimiter === 'whitespace') {
        return line.trim().split(/\s{2,}|\t+/).filter(Boolean).map((s) => s.trim());
    }
    return parseDelimitedLine(line, delimiter);
}
function detectDelimiter(lines, sourceType) {
    if (sourceType === 'tsv')
        return '\t';
    if (sourceType === 'csv')
        return ',';
    const sample = lines.slice(0, 5);
    const tabCount = sample.reduce((acc, l) => acc + (l.match(/\t/g)?.length ?? 0), 0);
    const commaCount = sample.reduce((acc, l) => acc + (l.match(/,/g)?.length ?? 0), 0);
    const semiCount = sample.reduce((acc, l) => acc + (l.match(/;/g)?.length ?? 0), 0);
    if (tabCount >= sample.length && tabCount >= commaCount)
        return '\t';
    if (commaCount >= sample.length)
        return ',';
    if (semiCount >= sample.length && semiCount > commaCount)
        return ';';
    return 'whitespace';
}
/**
 * 解析 JSON / CSV / TSV / 粘贴文本为 TransactionInput 列表
 */
export function parseTabularContent(text, options) {
    const warnings = [];
    const trimmed = text.replace(/^\uFEFF/, '').trim();
    if (!trimmed) {
        return {
            detected_platform: options?.platform ?? '通用',
            transactions: [],
            warnings: ['输入内容为空'],
            row_count: 0,
            headers: [],
            column_map: {},
        };
    }
    // 1. JSON mode
    const looksLikeJson = options?.sourceType === 'json' ||
        trimmed.startsWith('[') ||
        trimmed.startsWith('{');
    if (looksLikeJson) {
        try {
            const parsed = JSON.parse(trimmed);
            const items = Array.isArray(parsed)
                ? parsed
                : parsed && typeof parsed === 'object' && Array.isArray(parsed.transactions)
                    ? parsed.transactions
                    : [];
            if (items.length === 0 && !Array.isArray(parsed)) {
                warnings.push('JSON 中未找到 transactions 数组');
            }
            const transactions = [];
            items.forEach((rawItem, idx) => {
                if (!rawItem || typeof rawItem !== 'object') {
                    warnings.push(`第 ${idx + 1} 项不是对象，已跳过`);
                    return;
                }
                const obj = rawItem;
                const txType = mapTxType(obj.tx_type ?? obj.type ?? obj.action ?? obj.side ?? obj['操作']);
                const txDate = parseDate(obj.tx_date ?? obj.date ?? obj['成交日期'] ?? obj['日期']);
                if (!txType) {
                    warnings.push(`第 ${idx + 1} 项无法识别交易类型，已跳过`);
                    return;
                }
                if (!txDate) {
                    warnings.push(`第 ${idx + 1} 项无法识别日期，已跳过`);
                    return;
                }
                const rawSym = String(obj.symbol ?? obj.code ?? obj['证券代码'] ?? obj['基金代码'] ?? '').trim();
                const isCashOnly = txType === 'deposit' || txType === 'withdraw' || txType === 'fee';
                if (!rawSym && !isCashOnly) {
                    warnings.push(`第 ${idx + 1} 项缺少证券代码，已跳过`);
                    return;
                }
                const name = obj.name != null ? String(obj.name).trim() : undefined;
                const classified = classifyAsset(rawSym || 'CASH', name);
                const fee = parseNumber(obj.fee ?? obj['手续费'] ?? obj['佣金']) +
                    parseNumber(obj.stamp_tax ?? obj['印花税']) +
                    parseNumber(obj.other_fee ?? obj['其他杂费']);
                transactions.push({
                    account_id: options?.accountId ?? (obj.account_id ? String(obj.account_id) : undefined),
                    account_name: options?.accountName ?? (obj.account_name ? String(obj.account_name) : undefined),
                    platform: options?.platform ?? (obj.platform ? String(obj.platform) : '通用'),
                    symbol: classified.symbol,
                    name: name || (classified.symbol === 'CASH' ? '现金' : classified.symbol),
                    asset_type: obj.asset_type ?? classified.asset_type,
                    tx_type: txType,
                    tx_date: txDate,
                    quantity: Math.abs(parseNumber(obj.quantity ?? obj.qty ?? obj.shares ?? obj['成交数量'] ?? obj['份额'])),
                    price: Math.abs(parseNumber(obj.price ?? obj.nav ?? obj['成交均价'] ?? obj['净值'])),
                    amount: Math.abs(parseNumber(obj.amount ?? obj.total ?? obj['成交金额'] ?? obj['发生金额'])),
                    fee: Math.abs(fee),
                    currency: obj.currency ? String(obj.currency).trim().toUpperCase() : classified.currency,
                    note: obj.note != null ? String(obj.note).trim() : undefined,
                });
            });
            return {
                detected_platform: options?.platform ?? '通用',
                transactions,
                warnings,
                row_count: items.length,
                headers: [],
                column_map: {},
            };
        }
        catch (err) {
            if (options?.sourceType === 'json') {
                return {
                    detected_platform: options?.platform ?? '通用',
                    transactions: [],
                    warnings: [`JSON 解析失败: ${err instanceof Error ? err.message : String(err)}`],
                    row_count: 0,
                    headers: [],
                    column_map: {},
                };
            }
            // Fall through to tabular parsing if not explicitly JSON
        }
    }
    // 2. CSV / TSV / Paste table mode
    const rawLines = trimmed
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0 && !l.startsWith('#'));
    if (rawLines.length < 2) {
        return {
            detected_platform: options?.platform ?? '通用',
            transactions: [],
            warnings: ['至少需要包含表头行与一行数据'],
            row_count: 0,
            headers: [],
            column_map: {},
        };
    }
    const delimiter = detectDelimiter(rawLines, options?.sourceType);
    // Locate header row within first 5 lines
    let headerIdx = 0;
    let headers = [];
    let columnMap = new Map();
    let bestScore = -1;
    const scanLimit = Math.min(5, rawLines.length - 1);
    for (let i = 0; i < scanLimit; i += 1) {
        const cols = splitRow(rawLines[i], delimiter);
        const map = new Map();
        cols.forEach((c, colIdx) => {
            const key = matchHeaderKey(c);
            if (key && !map.has(key)) {
                map.set(key, colIdx);
            }
        });
        const score = (map.has('tx_date') ? 2 : 0) +
            (map.has('tx_type') ? 2 : 0) +
            (map.has('symbol') ? 2 : 0) +
            (map.has('amount') ? 1 : 0) +
            (map.has('quantity') ? 1 : 0) +
            (map.has('price') ? 1 : 0);
        if (score > bestScore) {
            bestScore = score;
            headerIdx = i;
            headers = cols;
            columnMap = map;
        }
    }
    if (headers.length === 0) {
        headers = splitRow(rawLines[0], delimiter);
    }
    if (options?.columnOverrides) {
        for (const [key, idx] of Object.entries(options.columnOverrides)) {
            if (typeof idx === 'number' && Number.isInteger(idx) && idx >= 0 && idx < headers.length) {
                columnMap.set(key, idx);
            }
        }
        bestScore =
            (columnMap.has('tx_date') ? 2 : 0) +
                (columnMap.has('tx_type') ? 2 : 0) +
                (columnMap.has('symbol') ? 2 : 0) +
                (columnMap.has('amount') ? 1 : 0) +
                (columnMap.has('quantity') ? 1 : 0) +
                (columnMap.has('price') ? 1 : 0);
    }
    const column_map = Object.fromEntries(columnMap);
    if (bestScore < 2) {
        return {
            detected_platform: options?.platform ?? '通用',
            transactions: [],
            warnings: ['未能识别有效的表格表头（需至少包含日期、类型或代码列）'],
            row_count: rawLines.length,
            headers,
            column_map,
        };
    }
    const detected_platform = detectPlatform(headers, trimmed, options?.platform);
    const dataLines = rawLines.slice(headerIdx + 1);
    const transactions = [];
    dataLines.forEach((line, i) => {
        const cols = splitRow(line, delimiter);
        if (cols.length === 0)
            return;
        const get = (key) => {
            const idx = columnMap.get(key);
            return idx != null && idx < cols.length ? cols[idx] : '';
        };
        const rawType = get('tx_type');
        const txType = mapTxType(rawType);
        const txDate = parseDate(get('tx_date'));
        if (!txDate) {
            warnings.push(`第 ${i + 1} 行无法解析日期 "${get('tx_date')}"，已跳过`);
            return;
        }
        if (!txType) {
            warnings.push(`第 ${i + 1} 行无法识别操作类型 "${rawType}"，已跳过`);
            return;
        }
        const rawSymbol = get('symbol').replace(/^="?|"?$/g, '').trim();
        const isCashOnly = txType === 'deposit' || txType === 'withdraw' || txType === 'fee';
        if (!rawSymbol && !isCashOnly) {
            warnings.push(`第 ${i + 1} 行缺少证券代码，已跳过`);
            return;
        }
        const name = get('name').trim() || undefined;
        const classified = classifyAsset(rawSymbol || 'CASH', name);
        const quantity = Math.abs(parseNumber(get('quantity')));
        const price = Math.abs(parseNumber(get('price')));
        let amount = Math.abs(parseNumber(get('amount')));
        if (amount === 0 && quantity > 0 && price > 0) {
            amount = quantity * price;
        }
        const fee = Math.abs(parseNumber(get('fee'))) +
            Math.abs(parseNumber(get('stamp_tax'))) +
            Math.abs(parseNumber(get('other_fee')));
        const currency = get('currency').trim().toUpperCase() || classified.currency;
        const note = get('note').trim() || undefined;
        transactions.push({
            account_id: options?.accountId,
            account_name: options?.accountName ?? `${detected_platform}账户`,
            platform: detected_platform,
            symbol: classified.symbol,
            name: name || (classified.symbol === 'CASH' ? '现金' : classified.symbol),
            asset_type: classified.asset_type,
            tx_type: txType,
            tx_date: txDate,
            quantity,
            price,
            amount,
            fee,
            currency,
            note,
        });
    });
    return {
        detected_platform,
        transactions,
        warnings,
        row_count: dataLines.length,
        headers,
        column_map,
    };
}
function sha256Hex(data) {
    return createHash('sha256').update(data).digest('hex');
}
function inferSourceType(filename, explicit) {
    if (explicit)
        return explicit;
    const ext = filename ? path.extname(filename).toLowerCase() : '';
    if (ext === '.json')
        return 'json';
    if (ext === '.tsv' || ext === '.txt')
        return 'tsv';
    return 'csv';
}
export function previewTabularBuffer(db, buf, options) {
    if (isXlsxBuffer(buf)) {
        return {
            detected_platform: options?.platform ?? '通用',
            detected_encoding: 'binary',
            file_deduplicated: false,
            headers: [],
            column_map: {},
            row_count: 0,
            would_insert: 0,
            would_skip: 0,
            preview_rows: [],
            warnings: [XLSX_WARNING],
            xlsx_detected: true,
        };
    }
    const fileHash = sha256Hex(buf);
    const { text, encoding } = decodeBuffer(buf);
    const inferredSourceType = inferSourceType(options?.filename, options?.sourceType);
    const existingBatch = db.findImportBatchByHash(fileHash);
    const file_deduplicated = Boolean(existingBatch);
    const parsed = parseTabularContent(text, {
        ...options,
        sourceType: inferredSourceType,
    });
    const existingAccount = options?.accountId
        ? undefined
        : db.findAccount(options?.accountName ?? `${parsed.detected_platform}账户`, parsed.detected_platform);
    const accountId = options?.accountId ?? existingAccount?.id;
    const seenFingerprints = new Set();
    let would_insert = 0;
    let would_skip = 0;
    const preview_rows = [];
    for (const tx of parsed.transactions) {
        const isCashOnly = tx.tx_type === 'deposit' || tx.tx_type === 'withdraw' || tx.tx_type === 'fee';
        const rawSymbol = tx.symbol?.trim() || (isCashOnly ? 'CASH' : '');
        const classified = classifyAsset(rawSymbol, tx.name);
        const rawQty = Number(tx.quantity ?? 0);
        const rawPrice = Number(tx.price ?? 0);
        const rawFee = Math.abs(Number(tx.fee ?? 0));
        let rawAmount = tx.amount != null ? Math.abs(Number(tx.amount)) : 0;
        if (rawAmount === 0 && rawQty !== 0 && rawPrice !== 0) {
            rawAmount = Math.abs(rawQty * rawPrice);
        }
        let quantity = Number.isFinite(rawQty) ? Math.abs(rawQty) : 0;
        let price = Number.isFinite(rawPrice) ? Math.abs(rawPrice) : 0;
        const amount = Number.isFinite(rawAmount) ? Math.abs(rawAmount) : 0;
        const fee = Number.isFinite(rawFee) ? rawFee : 0;
        if (price === 0 && quantity > 0 && amount > 0 && tx.tx_type !== 'dividend') {
            price = amount / quantity;
        }
        if (quantity === 0 &&
            price > 0 &&
            amount > 0 &&
            (tx.tx_type === 'buy' || tx.tx_type === 'sell' || tx.tx_type === 'reinvest')) {
            quantity = amount / price;
        }
        const txDate = tx.tx_date.trim();
        const fp = computeTransactionFingerprint({
            account_id: accountId ?? '__NEW__',
            symbol: classified.symbol,
            tx_type: tx.tx_type,
            tx_date: txDate,
            quantity,
            price,
            amount,
            fee,
        });
        const duplicate = seenFingerprints.has(fp) || (accountId ? db.hasTransactionFingerprint(fp) : false);
        seenFingerprints.add(fp);
        if (duplicate)
            would_skip += 1;
        else
            would_insert += 1;
        if (preview_rows.length < 10) {
            preview_rows.push({
                tx_date: txDate,
                symbol: classified.symbol,
                name: tx.name?.trim() || (classified.symbol === 'CASH' ? '现金' : classified.symbol),
                asset_type: tx.asset_type ?? classified.asset_type,
                tx_type: tx.tx_type,
                quantity,
                price,
                amount,
                fee,
                duplicate,
            });
        }
    }
    return {
        detected_platform: parsed.detected_platform,
        detected_encoding: encoding,
        file_deduplicated,
        headers: parsed.headers,
        column_map: parsed.column_map,
        row_count: parsed.row_count,
        would_insert,
        would_skip,
        preview_rows,
        warnings: parsed.warnings,
    };
}
export function importTabularBuffer(db, buf, options) {
    const fileHash = sha256Hex(buf);
    const inferredSourceType = inferSourceType(options?.filename, options?.sourceType);
    if (isXlsxBuffer(buf)) {
        const syntheticBatch = {
            id: `bat_xlsx_${fileHash.slice(0, 12)}`,
            source_type: inferredSourceType,
            platform: options?.platform ?? '通用',
            filename: options?.filename,
            file_hash: fileHash,
            row_count: 0,
            inserted_count: 0,
            skipped_count: 0,
            summary: '检测到二进制 .xlsx 文件，未写入账本',
            created_at: new Date().toISOString(),
        };
        return {
            batch: syntheticBatch,
            deduplicated: false,
            detected_platform: options?.platform ?? '通用',
            detected_encoding: 'binary',
            inserted_tx: 0,
            skipped_tx: 0,
            warnings: [XLSX_WARNING],
        };
    }
    const { text, encoding } = decodeBuffer(buf);
    const existing = db.findImportBatchByHash(fileHash);
    if (existing) {
        return {
            batch: existing,
            deduplicated: true,
            detected_platform: existing.platform,
            detected_encoding: encoding,
            inserted_tx: 0,
            skipped_tx: existing.row_count,
            warnings: ['文件哈希已存在，已自动跳过重复导入'],
        };
    }
    const parsed = parseTabularContent(text, {
        ...options,
        sourceType: inferredSourceType,
    });
    if (parsed.transactions.length === 0) {
        const syntheticBatch = {
            id: `bat_empty_${fileHash.slice(0, 12)}`,
            source_type: inferredSourceType,
            platform: parsed.detected_platform,
            filename: options?.filename,
            file_hash: fileHash,
            row_count: parsed.row_count,
            inserted_count: 0,
            skipped_count: 0,
            summary: `未导入有效交易记录：${parsed.warnings[0] ?? '0 条'}`,
            created_at: new Date().toISOString(),
        };
        return {
            batch: syntheticBatch,
            deduplicated: false,
            detected_platform: parsed.detected_platform,
            detected_encoding: encoding,
            inserted_tx: 0,
            skipped_tx: 0,
            warnings: parsed.warnings,
        };
    }
    const batchId = `bat_${fileHash.slice(0, 12)}`;
    const txsWithBatch = parsed.transactions.map((tx) => ({
        ...tx,
        source_batch_id: batchId,
    }));
    const account = options?.accountId
        ? undefined
        : db.ensureAccount(options?.accountName ?? `${parsed.detected_platform}账户`, parsed.detected_platform);
    const finalizedTxs = txsWithBatch.map((tx) => ({
        ...tx,
        account_id: tx.account_id ?? account?.id,
    }));
    const batchRes = db.recordTransactionsBatch(finalizedTxs);
    const batch = db.insertImportBatch({
        id: batchId,
        source_type: inferredSourceType,
        platform: parsed.detected_platform,
        filename: options?.filename,
        file_hash: fileHash,
        row_count: parsed.row_count,
        inserted_count: batchRes.inserted,
        skipped_count: batchRes.skipped,
        summary: `导入 ${parsed.detected_platform} 交易记录：新增 ${batchRes.inserted} 条，跳过重复 ${batchRes.skipped} 条`,
    });
    return {
        batch,
        deduplicated: false,
        detected_platform: parsed.detected_platform,
        detected_encoding: encoding,
        inserted_tx: batchRes.inserted,
        skipped_tx: batchRes.skipped,
        warnings: parsed.warnings,
    };
}
export function importTabularFile(db, filePath, options) {
    const buf = fs.readFileSync(filePath);
    const filename = path.basename(filePath);
    return importTabularBuffer(db, buf, { ...options, filename });
}
export function importTabularText(db, text, options) {
    const buf = Buffer.from(text, 'utf8');
    return importTabularBuffer(db, buf, {
        ...options,
        sourceType: options?.sourceType ?? 'paste',
    });
}
//# sourceMappingURL=tabular.js.map