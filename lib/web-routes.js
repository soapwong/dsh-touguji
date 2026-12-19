import fs from 'node:fs';
import path from 'node:path';
import { buildCalendarMonth } from './analytics/calendar.js';
import { computePortfolioSummary } from './analytics/engine.js';
import { computeLookthrough } from './analytics/lookthrough.js';
import { importScreenshot } from './importers/index.js';
import { importTabularBuffer, previewTabularBuffer } from './importers/tabular.js';
import { syncQuotes } from './market/quotes.js';
const MAX_JSON_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_SCREENSHOT_BYTES = 15 * 1024 * 1024; // 15 MB
const CONTENT_TYPES = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.bmp': 'image/bmp',
    '.bin': 'application/octet-stream',
};
class PayloadTooLargeError extends Error {
    constructor(maxBytes) {
        super(`请求体超过大小限制（最大 ${Math.round(maxBytes / (1024 * 1024))} MB）`);
        this.name = 'PayloadTooLargeError';
    }
}
class BadRequestError extends Error {
    constructor(message) {
        super(message);
        this.name = 'BadRequestError';
    }
}
function sendJson(res, status, payload) {
    if (res.writableEnded)
        return;
    const body = JSON.stringify(payload);
    res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'Content-Length': Buffer.byteLength(body),
    });
    res.end(body);
}
function sendError(res, err) {
    if (res.writableEnded)
        return;
    if (err instanceof PayloadTooLargeError) {
        sendJson(res, 413, { ok: false, error: err.message });
        return;
    }
    if (err instanceof BadRequestError) {
        sendJson(res, 400, { ok: false, error: err.message });
        return;
    }
    const message = err instanceof Error ? err.message : String(err);
    sendJson(res, 500, { ok: false, error: message || '内部服务错误' });
}
function readBodyBuffer(req, maxBytes) {
    return new Promise((resolve, reject) => {
        const contentLengthHeader = req.headers['content-length'];
        if (typeof contentLengthHeader === 'string') {
            const declared = Number.parseInt(contentLengthHeader, 10);
            if (Number.isFinite(declared) && declared > maxBytes) {
                req.resume();
                reject(new PayloadTooLargeError(maxBytes));
                return;
            }
        }
        const chunks = [];
        let total = 0;
        let settled = false;
        const fail = (err) => {
            if (settled)
                return;
            settled = true;
            reject(err);
        };
        req.on('data', (chunk) => {
            if (settled)
                return;
            const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
            total += buf.length;
            if (total > maxBytes) {
                req.destroy();
                fail(new PayloadTooLargeError(maxBytes));
                return;
            }
            chunks.push(buf);
        });
        req.on('end', () => {
            if (settled)
                return;
            settled = true;
            resolve(Buffer.concat(chunks, total));
        });
        req.on('error', (err) => {
            fail(err instanceof Error ? err : new Error(String(err)));
        });
    });
}
async function readJsonBody(req, maxBytes) {
    const buf = await readBodyBuffer(req, maxBytes);
    const text = buf.toString('utf8').trim();
    if (!text) {
        throw new BadRequestError('请求体不能为空');
    }
    try {
        return JSON.parse(text);
    }
    catch {
        throw new BadRequestError('请求体不是有效的 JSON');
    }
}
function getSearchParams(req) {
    try {
        const url = new URL(req.url ?? '/', 'http://127.0.0.1');
        return url.searchParams;
    }
    catch {
        return new URLSearchParams();
    }
}
function currentMonthString() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
}
function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
/**
 * Check fail-closed DSH 0.2.3+/0.3.x connection authentication.
 * Returns null if allowed, otherwise `{ status, message }`.
 */
function checkRequestAuth(req, peer, getConnection) {
    if (peer !== undefined) {
        if (peer === null || typeof peer !== 'object') {
            return { status: 401, message: '未授权访问' };
        }
        const signal = isRecord(peer.signal) ? peer.signal : undefined;
        if (signal?.aborted === true) {
            return { status: 401, message: '会话已中止' };
        }
        if (peer.authenticated === false) {
            return { status: 401, message: '未登录或会话已过期' };
        }
        if (peer.authorized === false) {
            return { status: 403, message: '无权访问该资源' };
        }
        if (typeof peer.role === 'string' && peer.role !== 'owner') {
            return { status: 403, message: '仅限账本所有者访问' };
        }
        const principal = isRecord(peer.principal) ? peer.principal : undefined;
        if (typeof principal?.kind === 'string' && principal.kind !== 'owner') {
            return { status: 403, message: '仅限账本所有者访问' };
        }
        return null;
    }
    const gate = getConnection();
    if (!gate || (typeof gate.requestRejection !== 'function' && typeof gate.admit !== 'function')) {
        return { status: 503, message: '鉴权服务未就绪，已拒绝请求' };
    }
    if (typeof gate.requestRejection === 'function') {
        const rejection = gate.requestRejection(req);
        if (rejection !== null && rejection !== undefined && rejection !== false) {
            if (typeof rejection === 'number') {
                const status = rejection >= 400 && rejection <= 599 ? rejection : 401;
                return { status, message: status === 403 ? '禁止访问' : '未授权访问' };
            }
            if (typeof rejection === 'string') {
                return { status: 401, message: rejection };
            }
            if (isRecord(rejection)) {
                const rawStatus = rejection.status ?? rejection.statusCode;
                const status = typeof rawStatus === 'number' && rawStatus >= 400 && rawStatus <= 599 ? rawStatus : 401;
                const msg = typeof rejection.message === 'string'
                    ? rejection.message
                    : typeof rejection.reason === 'string'
                        ? rejection.reason
                        : status === 403
                            ? '禁止访问'
                            : '未授权访问';
                return { status, message: msg };
            }
            return { status: 401, message: '未授权访问' };
        }
    }
    if (typeof gate.admit === 'function') {
        let admitted;
        try {
            admitted = gate.admit(req);
        }
        catch {
            return { status: 503, message: '鉴权服务不可用' };
        }
        if (admitted === false || admitted === null || admitted === undefined) {
            return { status: 401, message: '未授权访问' };
        }
        if (isRecord(admitted) && 'rejection' in admitted && admitted.rejection !== undefined) {
            const rawStatus = admitted.rejection;
            const status = typeof rawStatus === 'number' && rawStatus >= 400 && rawStatus <= 599 ? rawStatus : 403;
            return { status, message: status === 401 ? '未授权访问' : '禁止访问' };
        }
        if (isRecord(admitted) && (admitted.ok === false || admitted.admitted === false)) {
            const rawStatus = admitted.status ?? admitted.statusCode;
            const status = typeof rawStatus === 'number' && rawStatus >= 400 && rawStatus <= 599 ? rawStatus : 403;
            const msg = typeof admitted.message === 'string'
                ? admitted.message
                : typeof admitted.reason === 'string'
                    ? admitted.reason
                    : '禁止访问';
            return { status, message: msg };
        }
    }
    return null;
}
/**
 * Wrap a DSH webServer so every registered route enforces fail-closed authentication.
 */
export function authenticatedWebRoutes(rawWebServer, getConnection) {
    return {
        register(route) {
            const wrapped = {
                kind: route.kind ?? 'exact',
                path: route.path,
                auth: route.auth ?? 'required',
                ...(route.method ? { method: route.method } : {}),
                handler: async (req, res, peer) => {
                    const authError = checkRequestAuth(req, peer, getConnection);
                    if (authError) {
                        sendJson(res, authError.status, { ok: false, error: authError.message });
                        return;
                    }
                    try {
                        await route.handler(req, res, peer);
                    }
                    catch (err) {
                        sendError(res, err);
                    }
                },
            };
            return rawWebServer.register(wrapped);
        },
    };
}
function buildSummary(db, config, accountId) {
    return computePortfolioSummary({
        accounts: db.listAccounts(),
        assets: db.listAssets(),
        transactions: db.listTransactions(accountId ? { account_id: accountId } : undefined),
        snapshots: db.listSnapshots(accountId ? { account_id: accountId } : undefined),
        navCache: db.getNavCacheMap(),
        accountId: accountId || undefined,
        riskFreeRate: config.riskFreeRate,
    });
}
async function runQuoteSync(db, config) {
    const assets = db.listAssets();
    const symbols = [];
    const seen = new Set();
    for (const asset of assets) {
        if (seen.has(asset.symbol))
            continue;
        seen.add(asset.symbol);
        symbols.push({ symbol: asset.symbol, asset_type: asset.asset_type });
    }
    if (symbols.length === 0) {
        return { updated: [], failed: [], total: 0 };
    }
    const result = await syncQuotes(symbols, {
        timeoutMs: config.quoteTimeoutMs,
    });
    for (const entry of result.updated) {
        db.upsertNavCache(entry);
    }
    return {
        updated: result.updated,
        failed: result.failed,
        total: symbols.length,
    };
}
function resolveSafeScreenshotPath(screenshotsDir, archivePath) {
    if (!archivePath)
        return null;
    const rootDir = path.resolve(screenshotsDir);
    const candidate = path.isAbsolute(archivePath)
        ? path.resolve(archivePath)
        : path.resolve(rootDir, archivePath);
    const rel = path.relative(rootDir, candidate);
    if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
        return null;
    }
    return candidate;
}
function serveScreenshot(db, batchId, res) {
    const cleanId = batchId?.trim();
    if (!cleanId || path.basename(cleanId) !== cleanId || cleanId.includes('..')) {
        sendJson(res, 400, { ok: false, error: '无效的截图批次 ID' });
        return;
    }
    const batch = db.getImportBatch(cleanId);
    if (!batch || batch.source_type !== 'screenshot' || !batch.archive_path) {
        sendJson(res, 404, { ok: false, error: '未找到对应截图归档' });
        return;
    }
    const safePath = resolveSafeScreenshotPath(db.getScreenshotsDir(), batch.archive_path);
    if (!safePath) {
        sendJson(res, 403, { ok: false, error: '拒绝访问归档目录外的文件' });
        return;
    }
    if (!fs.existsSync(safePath)) {
        sendJson(res, 404, { ok: false, error: '截图文件不存在' });
        return;
    }
    const stat = fs.statSync(safePath);
    if (!stat.isFile()) {
        sendJson(res, 404, { ok: false, error: '截图路径不是有效文件' });
        return;
    }
    const ext = path.extname(safePath).toLowerCase();
    const contentType = CONTENT_TYPES[ext] ?? 'application/octet-stream';
    const bytes = fs.readFileSync(safePath);
    res.writeHead(200, {
        'Content-Type': contentType,
        'Content-Length': bytes.length,
        'Cache-Control': 'private, max-age=3600',
    });
    res.end(bytes);
}
function parseColumnOverrides(value) {
    if (!isRecord(value))
        return undefined;
    const out = {};
    let hasAny = false;
    for (const [key, raw] of Object.entries(value)) {
        if (typeof raw === 'number' && Number.isInteger(raw) && raw >= 0) {
            out[key] = raw;
            hasAny = true;
        }
    }
    return hasAny ? out : undefined;
}
function buildScreenshotParsePrompt(archivePath, platform, category) {
    const parts = [
        `请读取本地已归档的投资截图文件：${archivePath}`,
        '提取图中可确认的结构化数据（持仓明细 holdings、交易流水 transactions、每日盈亏 daily_pnl），',
        `然后调用工具 touguji_import_screenshot，传入 file_path="${archivePath}"`,
    ];
    if (platform)
        parts.push(`、platform="${platform}"`);
    if (category)
        parts.push(`、category="${category}"`);
    parts.push(' 以及提取出的 holdings / transactions / daily_pnl，增量合并写入已有批次。');
    parts.push('若某些字段模糊或缺失请留空，不要编造数值。');
    return parts.join('');
}
async function tryQueueScreenshotParse(getAgents, sessionId, promptText) {
    const agents = getAgents?.();
    if (!agents || typeof agents.get !== 'function') {
        return { queued: false, reason: '宿主 agents 服务不可用，请复制提示词到对话发送' };
    }
    const agent = agents.get(sessionId);
    if (!agent) {
        return { queued: false, reason: '未找到指定会话，请复制提示词到对话发送' };
    }
    const dispatch = typeof agent.followup === 'function'
        ? agent.followup.bind(agent)
        : typeof agent.steer === 'function'
            ? agent.steer.bind(agent)
            : null;
    if (!dispatch) {
        return { queued: false, reason: '当前会话不支持自动入队消息，请复制提示词到对话发送' };
    }
    try {
        const modName = '@deepseek-ai/dsh-llm';
        const mod = (await import(modName));
        const msg = typeof mod?.createUserMessage === 'function'
            ? mod.createUserMessage(promptText)
            : { role: 'user', content: promptText };
        await dispatch(msg);
        return { queued: true };
    }
    catch (err) {
        return {
            queued: false,
            reason: err instanceof Error ? err.message : '消息入队失败，请复制提示词到对话发送',
        };
    }
}
/**
 * Register all 投股基 REST endpoints on a DSH webServer using fail-closed auth.
 * Returns an array of disposers returned by `webServer.register`.
 */
export function registerTougujiWebRoutes(rawWebServer, getConnection, db, config, getAgents) {
    const routes = authenticatedWebRoutes(rawWebServer, getConnection);
    const disposers = [];
    const sendMethodNotAllowed = (res, allowed) => {
        res.writeHead(405, {
            Allow: allowed,
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store',
        });
        res.end(JSON.stringify({ ok: false, error: `不支持的请求方法，仅支持 ${allowed}` }));
    };
    const add = (spec) => {
        disposers.push(routes.register(spec));
    };
    add({
        kind: 'exact',
        path: '/plugins/dsh-touguji/summary',
        handler: (req, res) => {
            if (req.method !== 'GET') {
                sendMethodNotAllowed(res, 'GET');
                return;
            }
            const accountId = getSearchParams(req).get('account_id') ?? undefined;
            const summary = buildSummary(db, config, accountId);
            sendJson(res, 200, summary);
        },
    });
    add({
        kind: 'exact',
        path: '/plugins/dsh-touguji/calendar',
        handler: (req, res) => {
            if (req.method !== 'GET') {
                sendMethodNotAllowed(res, 'GET');
                return;
            }
            const params = getSearchParams(req);
            const month = params.get('month')?.trim() || currentMonthString();
            if (!/^\d{4}-\d{2}$/.test(month)) {
                throw new BadRequestError('month 参数格式必须为 YYYY-MM');
            }
            const accountId = params.get('account_id') ?? undefined;
            const summary = buildSummary(db, config, accountId);
            const calendar = buildCalendarMonth({
                month,
                snapshots: db.listSnapshots(accountId ? { account_id: accountId } : undefined),
                transactions: db.listTransactions(accountId ? { account_id: accountId } : undefined),
                equityCurve: summary.equity_curve,
            });
            sendJson(res, 200, calendar);
        },
    });
    add({
        kind: 'exact',
        path: '/plugins/dsh-touguji/lookthrough',
        handler: (req, res) => {
            if (req.method !== 'GET') {
                sendMethodNotAllowed(res, 'GET');
                return;
            }
            const accountId = getSearchParams(req).get('account_id') ?? undefined;
            const summary = buildSummary(db, config, accountId);
            const report = computeLookthrough({
                summary,
                fundHoldings: db.listFundHoldings(),
            });
            sendJson(res, 200, report);
        },
    });
    add({
        kind: 'exact',
        path: '/plugins/dsh-touguji/transactions',
        handler: async (req, res) => {
            if (req.method === 'GET') {
                const params = getSearchParams(req);
                const symbol = params.get('symbol')?.trim() || undefined;
                const accountId = params.get('account_id')?.trim() || undefined;
                const limitRaw = params.get('limit');
                const limit = limitRaw ? Number.parseInt(limitRaw, 10) : undefined;
                const transactions = db.listTransactions({
                    symbol,
                    account_id: accountId,
                    limit: Number.isFinite(limit) && (limit ?? 0) > 0 ? limit : 200,
                });
                sendJson(res, 200, { transactions });
                return;
            }
            if (req.method === 'POST') {
                const body = await readJsonBody(req, MAX_JSON_BYTES);
                if (!isRecord(body) || typeof body.symbol !== 'string' || !body.symbol.trim()) {
                    throw new BadRequestError('缺少有效的标的代码 symbol');
                }
                if (typeof body.tx_type !== 'string' || !body.tx_type.trim()) {
                    throw new BadRequestError('缺少有效的交易类型 tx_type');
                }
                if (typeof body.tx_date !== 'string' || !body.tx_date.trim()) {
                    throw new BadRequestError('缺少有效的交易日期 tx_date');
                }
                const result = db.recordTransaction(body);
                sendJson(res, 201, { ok: true, ...result });
                return;
            }
            sendMethodNotAllowed(res, 'GET, POST');
        },
    });
    add({
        kind: 'exact',
        path: '/plugins/dsh-touguji/import/tabular',
        handler: async (req, res) => {
            if (req.method !== 'POST') {
                sendMethodNotAllowed(res, 'POST');
                return;
            }
            const body = await readJsonBody(req, MAX_JSON_BYTES);
            if (!isRecord(body)) {
                throw new BadRequestError('缺少有效的账单请求体');
            }
            let buf;
            if (typeof body.file_base64 === 'string' && body.file_base64.trim().length > 0) {
                buf = Buffer.from(body.file_base64.trim(), 'base64');
            }
            else if (typeof body.content === 'string' && body.content.trim().length > 0) {
                buf = Buffer.from(body.content, 'utf8');
            }
            else {
                throw new BadRequestError('请提供 file_base64 或账单文本 content');
            }
            const opts = {
                sourceType: body.source_type,
                platform: body.platform,
                accountName: body.account_name,
                filename: body.filename,
                columnOverrides: parseColumnOverrides(body.column_overrides),
            };
            if (body.dry_run === true) {
                const preview = previewTabularBuffer(db, buf, opts);
                sendJson(res, 200, preview);
                return;
            }
            const result = importTabularBuffer(db, buf, opts);
            let quoteSync;
            if (body.auto_sync_quotes !== false &&
                config.enableQuoteSync !== false &&
                result.inserted_tx > 0) {
                try {
                    const syncRes = await runQuoteSync(db, config);
                    quoteSync = {
                        total: syncRes.total,
                        updated_count: syncRes.updated.length,
                        failed_count: syncRes.failed.length,
                    };
                }
                catch (err) {
                    quoteSync = {
                        skipped: true,
                        error: err instanceof Error ? err.message : String(err),
                    };
                }
            }
            sendJson(res, 200, quoteSync ? { ...result, quote_sync: quoteSync } : result);
        },
    });
    add({
        kind: 'exact',
        path: '/plugins/dsh-touguji/imports',
        handler: (req, res) => {
            if (req.method === 'GET') {
                const batches = db.listImportBatches({ limit: 50 });
                sendJson(res, 200, { imports: batches });
                return;
            }
            if (req.method === 'DELETE') {
                const id = getSearchParams(req).get('id')?.trim();
                if (!id) {
                    throw new BadRequestError('缺少批次参数 id');
                }
                const result = db.deleteImportBatch(id);
                sendJson(res, result.ok ? 200 : 404, result);
                return;
            }
            sendMethodNotAllowed(res, 'GET, DELETE');
        },
    });
    add({
        kind: 'exact',
        path: '/plugins/dsh-touguji/snapshots/batch',
        handler: async (req, res) => {
            if (req.method !== 'POST') {
                sendMethodNotAllowed(res, 'POST');
                return;
            }
            const body = await readJsonBody(req, MAX_JSON_BYTES);
            if (!isRecord(body) || !Array.isArray(body.holdings) || body.holdings.length === 0) {
                throw new BadRequestError('请提供非空的 holdings 数组');
            }
            const defaultPlatform = typeof body.platform === 'string' && body.platform.trim() ? body.platform.trim() : undefined;
            const defaultAccountName = typeof body.account_name === 'string' && body.account_name.trim()
                ? body.account_name.trim()
                : undefined;
            const defaultSnapshotDate = typeof body.snapshot_date === 'string' && body.snapshot_date.trim()
                ? body.snapshot_date.trim()
                : undefined;
            const items = body.holdings.map((item) => ({
                ...item,
                platform: item.platform ?? defaultPlatform,
                account_name: item.account_name ?? defaultAccountName,
                snapshot_date: item.snapshot_date ?? defaultSnapshotDate,
            }));
            const batchResult = db.recordSnapshotsBatch(items, {
                platform: defaultPlatform,
                account_name: defaultAccountName,
                source_type: 'manual',
                summary: `基准持仓批量录入 ${items.length} 条`,
            });
            let quoteSync;
            if (body.auto_sync_quotes !== false &&
                config.enableQuoteSync !== false &&
                batchResult.inserted_snapshots > 0) {
                try {
                    const syncRes = await runQuoteSync(db, config);
                    quoteSync = {
                        total: syncRes.total,
                        updated_count: syncRes.updated.length,
                        failed_count: syncRes.failed.length,
                    };
                }
                catch (err) {
                    quoteSync = {
                        skipped: true,
                        error: err instanceof Error ? err.message : String(err),
                    };
                }
            }
            sendJson(res, 200, {
                ok: true,
                ...batchResult,
                ...(quoteSync ? { quote_sync: quoteSync } : {}),
            });
        },
    });
    add({
        kind: 'exact',
        path: '/plugins/dsh-touguji/demo/seed',
        handler: (req, res) => {
            if (req.method !== 'POST') {
                sendMethodNotAllowed(res, 'POST');
                return;
            }
            const result = db.seedDemoPortfolio();
            sendJson(res, 200, result);
        },
    });
    add({
        kind: 'exact',
        path: '/plugins/dsh-touguji/import/screenshot-parse',
        handler: async (req, res) => {
            if (req.method !== 'POST') {
                sendMethodNotAllowed(res, 'POST');
                return;
            }
            const body = await readJsonBody(req, MAX_JSON_BYTES);
            const cleanId = typeof body?.batch_id === 'string' ? body.batch_id.trim() : '';
            if (!cleanId || path.basename(cleanId) !== cleanId || cleanId.includes('..')) {
                throw new BadRequestError('无效的截图批次 ID batch_id');
            }
            const batch = db.getImportBatch(cleanId);
            if (!batch || batch.source_type !== 'screenshot' || !batch.archive_path) {
                sendJson(res, 404, { ok: false, error: '未找到对应截图归档' });
                return;
            }
            const safePath = resolveSafeScreenshotPath(db.getScreenshotsDir(), batch.archive_path);
            if (!safePath) {
                sendJson(res, 403, { ok: false, error: '拒绝访问归档目录外的文件' });
                return;
            }
            const promptText = buildScreenshotParsePrompt(safePath, batch.platform, batch.category);
            const sessionId = typeof body.session_id === 'string' && body.session_id.trim()
                ? body.session_id.trim()
                : undefined;
            if (sessionId) {
                const queuedRes = await tryQueueScreenshotParse(getAgents, sessionId, promptText);
                const payload = {
                    ok: true,
                    queued: queuedRes.queued,
                    batch_id: cleanId,
                    archive_path: safePath,
                    prompt_text: promptText,
                    ...(queuedRes.reason ? { reason: queuedRes.reason } : {}),
                };
                sendJson(res, 200, payload);
                return;
            }
            const payload = {
                ok: true,
                queued: false,
                batch_id: cleanId,
                archive_path: safePath,
                prompt_text: promptText,
                reason: '未提供 session_id，请复制提示词到对话发送',
            };
            sendJson(res, 200, payload);
        },
    });
    add({
        kind: 'exact',
        path: '/plugins/dsh-touguji/import/screenshot',
        handler: async (req, res) => {
            if (req.method !== 'POST') {
                sendMethodNotAllowed(res, 'POST');
                return;
            }
            const body = await readJsonBody(req, MAX_SCREENSHOT_BYTES);
            if (!isRecord(body) || (!body.file_path && !body.data_url)) {
                throw new BadRequestError('请提供 file_path 或 data_url');
            }
            const result = importScreenshot(db, body);
            sendJson(res, 200, result);
        },
    });
    add({
        kind: 'exact',
        path: '/plugins/dsh-touguji/screenshots',
        handler: (req, res) => {
            if (req.method !== 'GET') {
                sendMethodNotAllowed(res, 'GET');
                return;
            }
            const category = getSearchParams(req).get('category')?.trim() || undefined;
            const batches = db.listImportBatches({
                source_type: 'screenshot',
                category: category && category !== 'all' ? category : undefined,
            });
            sendJson(res, 200, { screenshots: batches });
        },
    });
    add({
        kind: 'exact',
        path: '/plugins/dsh-touguji/screenshot',
        handler: (req, res) => {
            if (req.method !== 'GET') {
                sendMethodNotAllowed(res, 'GET');
                return;
            }
            const id = getSearchParams(req).get('id');
            serveScreenshot(db, id, res);
        },
    });
    add({
        kind: 'exact',
        path: '/plugins/dsh-touguji/quotes/sync',
        handler: async (req, res) => {
            if (req.method !== 'POST') {
                sendMethodNotAllowed(res, 'POST');
                return;
            }
            if (config.enableQuoteSync === false) {
                sendJson(res, 200, {
                    ok: true,
                    skipped: true,
                    reason: '行情同步已在配置中禁用',
                    updated: [],
                    failed: [],
                    total: 0,
                });
                return;
            }
            const result = await runQuoteSync(db, config);
            sendJson(res, 200, { ok: true, ...result });
        },
    });
    add({
        kind: 'exact',
        path: '/plugins/dsh-touguji/reviews',
        handler: async (req, res) => {
            if (req.method === 'GET') {
                const period = getSearchParams(req).get('period')?.trim() || undefined;
                const reviews = db.listReviewNotes(period);
                sendJson(res, 200, { reviews });
                return;
            }
            if (req.method === 'POST') {
                const body = await readJsonBody(req, MAX_JSON_BYTES);
                if (!isRecord(body) ||
                    typeof body.period !== 'string' ||
                    !body.period.trim() ||
                    typeof body.title !== 'string' ||
                    !body.title.trim() ||
                    typeof body.content !== 'string' ||
                    !body.content.trim()) {
                    throw new BadRequestError('请提供 period、title 和 content');
                }
                const note = db.saveReviewNote({
                    period: body.period.trim(),
                    title: body.title.trim(),
                    content: body.content.trim(),
                    tags: Array.isArray(body.tags)
                        ? body.tags.filter((t) => typeof t === 'string' && t.trim().length > 0)
                        : undefined,
                });
                sendJson(res, 201, { ok: true, review: note });
                return;
            }
            sendMethodNotAllowed(res, 'GET, POST');
        },
    });
    return disposers;
}
//# sourceMappingURL=web-routes.js.map