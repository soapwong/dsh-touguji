import { buildCalendarMonth } from './analytics/calendar.js';
import { computePortfolioSummary } from './analytics/engine.js';
import { computeLookthrough } from './analytics/lookthrough.js';
import { importScreenshot, importTabularFile, importTabularText } from './importers/index.js';
import { syncQuotes } from './market/quotes.js';
function currentMonthString() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}
function asString(value) {
    return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}
function asNumber(value) {
    if (typeof value === 'number' && Number.isFinite(value))
        return value;
    if (typeof value === 'string' && value.trim() !== '') {
        const parsed = Number(value);
        if (Number.isFinite(parsed))
            return parsed;
    }
    return undefined;
}
async function tryLoadDefineTool() {
    try {
        const modName = '@deepseek-ai/dsh-tools';
        const mod = (await import(modName));
        return typeof mod?.defineTool === 'function' ? mod.defineTool : null;
    }
    catch {
        return null;
    }
}
export function buildTougujiTools(db, config) {
    const getSummary = (accountId) => computePortfolioSummary({
        accounts: db.listAccounts(),
        assets: db.listAssets(),
        transactions: db.listTransactions(accountId ? { account_id: accountId } : undefined),
        snapshots: db.listSnapshots(accountId ? { account_id: accountId } : undefined),
        navCache: db.getNavCacheMap(),
        accountId,
        riskFreeRate: config.riskFreeRate,
    });
    const runQuoteSyncHelper = async () => {
        const assets = db.listAssets();
        const unique = new Map();
        for (const asset of assets) {
            if (!unique.has(asset.symbol)) {
                unique.set(asset.symbol, { symbol: asset.symbol, asset_type: asset.asset_type });
            }
        }
        const targets = Array.from(unique.values());
        if (targets.length === 0) {
            return { updated: [], failed: [], total: 0 };
        }
        const result = await syncQuotes(targets, { timeoutMs: config.quoteTimeoutMs });
        for (const entry of result.updated) {
            db.upsertNavCache(entry);
        }
        return {
            total: targets.length,
            updated_count: result.updated.length,
            failed_count: result.failed.length,
            updated: result.updated,
            failed: result.failed,
        };
    };
    return [
        {
            name: 'touguji_import_screenshot',
            description: '导入并自动分类归档投资截图（持仓快照、成交记录、当日盈亏、分红、基金详情等）。支持本地文件路径或 data URL；如果用户直接粘贴图片且没有文件路径，也可以只传识别出的 holdings / transactions / daily_pnl 结构化数据直接入库。所有数据仅保存在本地 SQLite 与归档目录。',
            parameters: {
                type: 'object',
                properties: {
                    file_path: { type: 'string', description: '截图本地文件绝对路径' },
                    data_url: { type: 'string', description: '截图 Base64 data URL' },
                    filename: { type: 'string', description: '原始文件名（用于辅助分类）' },
                    platform: { type: 'string', description: '来源平台，如 东方财富/同花顺/天天基金/支付宝' },
                    account_id: { type: 'string', description: '指定账户 ID' },
                    account_name: { type: 'string', description: '指定账户名称' },
                    category: {
                        type: 'string',
                        enum: [
                            'holdings_snapshot',
                            'trade_order',
                            'daily_pnl',
                            'dividend',
                            'fund_detail',
                            'other',
                        ],
                        description: '截图分类，留空则自动识别',
                    },
                    hint_text: { type: 'string', description: '截图文字摘要/OCR线索，用于自动分类' },
                    snapshot_date: { type: 'string', description: '快照日期 YYYY-MM-DD' },
                    holdings: {
                        type: 'array',
                        description: '从截图中识别出的持仓列表',
                        items: {
                            type: 'object',
                            properties: {
                                symbol: { type: 'string' },
                                name: { type: 'string' },
                                asset_type: { type: 'string' },
                                quantity: { type: 'number' },
                                cost_price: { type: 'number' },
                                current_price: { type: 'number' },
                                market_value: { type: 'number' },
                                unrealized_pnl: { type: 'number' },
                                daily_pnl: { type: 'number' },
                            },
                            required: ['symbol'],
                        },
                    },
                    transactions: {
                        type: 'array',
                        description: '从截图中识别出的交易流水',
                        items: {
                            type: 'object',
                            properties: {
                                symbol: { type: 'string' },
                                name: { type: 'string' },
                                tx_type: { type: 'string' },
                                tx_date: { type: 'string' },
                                quantity: { type: 'number' },
                                price: { type: 'number' },
                                amount: { type: 'number' },
                                fee: { type: 'number' },
                                note: { type: 'string' },
                            },
                            required: ['symbol', 'tx_type', 'tx_date'],
                        },
                    },
                    daily_pnl: {
                        type: 'array',
                        description: '从截图中识别出的每日盈亏',
                        items: {
                            type: 'object',
                            properties: {
                                date: { type: 'string' },
                                daily_pnl: { type: 'number' },
                                daily_return_pct: { type: 'number' },
                                total_assets: { type: 'number' },
                                note: { type: 'string' },
                            },
                            required: ['date', 'daily_pnl'],
                        },
                    },
                    summary: { type: 'string', description: '截图摘要说明' },
                },
            },
            execute: (args) => {
                return importScreenshot(db, {
                    file_path: asString(args.file_path),
                    data_url: asString(args.data_url),
                    filename: asString(args.filename),
                    platform: asString(args.platform),
                    account_id: asString(args.account_id),
                    account_name: asString(args.account_name),
                    category: asString(args.category),
                    hint_text: asString(args.hint_text),
                    snapshot_date: asString(args.snapshot_date),
                    holdings: Array.isArray(args.holdings)
                        ? args.holdings
                        : undefined,
                    transactions: Array.isArray(args.transactions)
                        ? args.transactions
                        : undefined,
                    daily_pnl: Array.isArray(args.daily_pnl)
                        ? args.daily_pnl
                        : undefined,
                    summary: asString(args.summary),
                });
            },
        },
        {
            name: 'touguji_import_file',
            description: '导入 CSV / TSV / JSON 投资账单文件（file_path）或用户直接粘贴的表格文本（content），自动检测 UTF-8/GB18030 编码与券商平台，幂等去重入库。',
            parameters: {
                type: 'object',
                properties: {
                    file_path: { type: 'string', description: '本地 CSV/TSV/JSON 文件路径' },
                    content: { type: 'string', description: '直接粘贴的 CSV/TSV/JSON 或表格文本' },
                    source_type: {
                        type: 'string',
                        enum: ['csv', 'tsv', 'json', 'paste'],
                        description: '来源格式（可选，留空自动推断）',
                    },
                    platform: { type: 'string', description: '券商/平台名（可选，留空自动识别）' },
                    account_name: { type: 'string', description: '写入的目标账户名称' },
                },
            },
            execute: (args) => {
                const filePath = asString(args.file_path);
                const content = asString(args.content);
                const opts = {
                    sourceType: asString(args.source_type),
                    platform: asString(args.platform),
                    accountName: asString(args.account_name),
                };
                if (filePath) {
                    return importTabularFile(db, filePath, opts);
                }
                if (content) {
                    return importTabularText(db, content, opts);
                }
                throw new Error('请至少提供 file_path 或 content 之一');
            },
        },
        {
            name: 'touguji_record_tx',
            description: '手工记录一笔投资交易流水（买入/卖出/分红/红利再投/入金/出金/费用/拆分/送转）。自动按标的分类并幂等去重。',
            parameters: {
                type: 'object',
                properties: {
                    symbol: { type: 'string', description: '标的代码，如 600519、510300、110011、AAPL' },
                    name: { type: 'string', description: '标的名称（可选）' },
                    asset_type: {
                        type: 'string',
                        enum: [
                            'a_stock',
                            'etf',
                            'otc_fund',
                            'convertible_bond',
                            'hk_stock',
                            'us_stock',
                            'cash',
                        ],
                        description: '资产类型（可选，留空自动分类）',
                    },
                    tx_type: {
                        type: 'string',
                        enum: [
                            'buy',
                            'sell',
                            'dividend',
                            'reinvest',
                            'deposit',
                            'withdraw',
                            'fee',
                            'split',
                            'bonus_share',
                        ],
                        description: '交易类型',
                    },
                    tx_date: { type: 'string', description: '交易日期 YYYY-MM-DD' },
                    quantity: { type: 'number', description: '数量/份额' },
                    price: { type: 'number', description: '成交价格/净值' },
                    amount: { type: 'number', description: '成交金额（正数）' },
                    fee: { type: 'number', description: '手续费/佣金/印花税合计' },
                    platform: { type: 'string', description: '平台/券商名' },
                    account_name: { type: 'string', description: '账户名' },
                    currency: { type: 'string', description: '币种，默认按市场推断' },
                    note: { type: 'string', description: '备注' },
                },
                required: ['symbol', 'tx_type', 'tx_date'],
            },
            execute: (args) => {
                const symbol = asString(args.symbol);
                const txType = asString(args.tx_type);
                const txDate = asString(args.tx_date);
                if (!symbol || !txType || !txDate) {
                    throw new Error('symbol、tx_type、tx_date 为必填项');
                }
                return db.recordTransaction({
                    symbol,
                    name: asString(args.name),
                    asset_type: asString(args.asset_type),
                    tx_type: txType,
                    tx_date: txDate,
                    quantity: asNumber(args.quantity),
                    price: asNumber(args.price),
                    amount: asNumber(args.amount),
                    fee: asNumber(args.fee),
                    platform: asString(args.platform),
                    account_name: asString(args.account_name),
                    currency: asString(args.currency) ?? config.defaultCurrency,
                    note: asString(args.note),
                });
            },
        },
        {
            name: 'touguji_portfolio_summary',
            description: '获取投股基组合完整总览：总资产、总盈亏、当日盈亏、XIRR/TWR/最大回撤/夏普/胜率/盈亏比、资产配置、当前持仓、已清仓归档与盈亏排行。',
            parameters: {
                type: 'object',
                properties: {
                    account_id: { type: 'string', description: '可选：按单个账户过滤' },
                },
            },
            execute: (args) => {
                return getSummary(asString(args.account_id));
            },
        },
        {
            name: 'touguji_pnl_calendar',
            description: '获取指定月份的每日收益日历（month 格式为 YYYY-MM），含红涨绿跌统计与最佳/最差交易日。',
            parameters: {
                type: 'object',
                properties: {
                    month: { type: 'string', description: '月份，格式 YYYY-MM，默认当月' },
                    account_id: { type: 'string', description: '可选：按账户过滤' },
                },
            },
            execute: (args) => {
                const month = asString(args.month) ?? currentMonthString();
                const accountId = asString(args.account_id);
                const summary = getSummary(accountId);
                return buildCalendarMonth({
                    month,
                    snapshots: db.listSnapshots(accountId ? { account_id: accountId } : undefined),
                    transactions: db.listTransactions(accountId ? { account_id: accountId } : undefined),
                    equityCurve: summary.equity_curve,
                });
            },
        },
        {
            name: 'touguji_lookthrough',
            description: '执行底层持仓穿透分析：合并股票直投和基金/ETF 底层重仓股暴露，输出股债现金比例、CR5/CR10 集中度、行业分布及风险提示。',
            parameters: {
                type: 'object',
                properties: {
                    account_id: { type: 'string', description: '可选：按账户过滤' },
                },
            },
            execute: (args) => {
                const summary = getSummary(asString(args.account_id));
                return computeLookthrough({
                    summary,
                    fundHoldings: db.listFundHoldings(),
                });
            },
        },
        {
            name: 'touguji_sync_quotes',
            description: '从公开行情源（天天基金/腾讯财经）同步持仓最新估值与净值到本地 SQLite nav_cache。',
            parameters: {
                type: 'object',
                properties: {},
            },
            execute: async () => {
                if (config.enableQuoteSync === false) {
                    return {
                        skipped: true,
                        reason: '行情同步已在配置中禁用',
                        updated: [],
                        failed: [],
                    };
                }
                return runQuoteSyncHelper();
            },
        },
        {
            name: 'touguji_save_review',
            description: '将 AI 生成的月度/年度/专题投资复盘笔记保存到本地 SQLite，便于长期回溯与对比。',
            parameters: {
                type: 'object',
                properties: {
                    period: { type: 'string', description: '复盘周期，如 2026-12、2026-W51、2026' },
                    title: { type: 'string', description: '复盘标题' },
                    content: { type: 'string', description: '复盘正文（支持 Markdown）' },
                    tags: {
                        type: 'array',
                        items: { type: 'string' },
                        description: '标签列表（可选）',
                    },
                },
                required: ['period', 'title', 'content'],
            },
            execute: (args) => {
                const period = asString(args.period);
                const title = asString(args.title);
                const content = asString(args.content);
                if (!period || !title || !content) {
                    throw new Error('period、title、content 为必填项');
                }
                const tags = Array.isArray(args.tags)
                    ? args.tags.filter((t) => typeof t === 'string' && t.trim().length > 0)
                    : undefined;
                return db.saveReviewNote({ period, title, content, tags });
            },
        },
        {
            name: 'touguji_upsert_holdings',
            description: '批量录入或更新用户当前初始/基准持仓快照（如“我目前持有茅台 100 股成本 1450”）。写入本地 SQLite position_snapshots 并按需触发一次公开行情同步。',
            parameters: {
                type: 'object',
                properties: {
                    holdings: {
                        type: 'array',
                        description: '持仓列表',
                        items: {
                            type: 'object',
                            properties: {
                                symbol: { type: 'string', description: '标的代码，如 600519、510300、110011' },
                                name: { type: 'string', description: '标的名称（可选）' },
                                asset_type: {
                                    type: 'string',
                                    enum: [
                                        'a_stock',
                                        'etf',
                                        'otc_fund',
                                        'convertible_bond',
                                        'hk_stock',
                                        'us_stock',
                                        'cash',
                                    ],
                                    description: '资产类型（可选，留空自动推断）',
                                },
                                quantity: { type: 'number', description: '持有数量/份额' },
                                cost_price: { type: 'number', description: '持仓成本均价' },
                                total_cost: { type: 'number', description: '总持仓成本（与 cost_price 二选一）' },
                                current_price: { type: 'number', description: '当前价格/净值（可选）' },
                                account_id: { type: 'string', description: '指定账户 ID（可选）' },
                                account_name: { type: 'string', description: '指定账户名称（可选）' },
                                platform: { type: 'string', description: '平台/券商名（可选）' },
                                snapshot_date: { type: 'string', description: '快照日期 YYYY-MM-DD（可选）' },
                            },
                            required: ['symbol', 'quantity'],
                        },
                    },
                    platform: { type: 'string', description: '默认平台/券商名（可选）' },
                    account_name: { type: 'string', description: '默认账户名称（可选）' },
                    snapshot_date: { type: 'string', description: '默认快照日期 YYYY-MM-DD（可选）' },
                    auto_sync_quotes: {
                        type: 'boolean',
                        description: '写入后是否自动同步一次最新公开行情（默认 true）',
                    },
                },
                required: ['holdings'],
            },
            execute: async (args) => {
                if (!Array.isArray(args.holdings) || args.holdings.length === 0) {
                    throw new Error('holdings 必须为非空数组');
                }
                const defaultPlatform = asString(args.platform);
                const defaultAccountName = asString(args.account_name);
                const defaultSnapshotDate = asString(args.snapshot_date);
                const items = [];
                for (const raw of args.holdings) {
                    if (!raw || typeof raw !== 'object' || Array.isArray(raw))
                        continue;
                    const rec = raw;
                    const symbol = asString(rec.symbol);
                    const quantity = asNumber(rec.quantity);
                    if (!symbol || quantity === undefined)
                        continue;
                    items.push({
                        symbol,
                        name: asString(rec.name),
                        asset_type: asString(rec.asset_type),
                        quantity,
                        cost_price: asNumber(rec.cost_price),
                        total_cost: asNumber(rec.total_cost),
                        current_price: asNumber(rec.current_price),
                        account_id: asString(rec.account_id),
                        account_name: asString(rec.account_name) ?? defaultAccountName,
                        platform: asString(rec.platform) ?? defaultPlatform,
                        snapshot_date: asString(rec.snapshot_date) ?? defaultSnapshotDate,
                    });
                }
                if (items.length === 0) {
                    throw new Error('holdings 中没有包含有效 symbol 与 quantity 的持仓记录');
                }
                const batchResult = db.recordSnapshotsBatch(items, {
                    platform: defaultPlatform,
                    account_name: defaultAccountName,
                    source_type: 'manual',
                    summary: `基准持仓批量录入 ${items.length} 条`,
                });
                let quoteSync;
                if (args.auto_sync_quotes !== false &&
                    config.enableQuoteSync !== false &&
                    batchResult.inserted_snapshots > 0) {
                    try {
                        const syncRes = await runQuoteSyncHelper();
                        quoteSync = {
                            total: syncRes.total,
                            updated_count: syncRes.updated_count,
                            failed_count: syncRes.failed_count,
                        };
                    }
                    catch (err) {
                        quoteSync = {
                            skipped: true,
                            error: err instanceof Error ? err.message : String(err),
                        };
                    }
                }
                return {
                    ok: true,
                    batch: batchResult.batch,
                    inserted_snapshots: batchResult.inserted_snapshots,
                    ...(quoteSync ? { quote_sync: quoteSync } : {}),
                };
            },
        },
    ];
}
export async function registerTougujiTools(toolsService, db, config) {
    const defineTool = await tryLoadDefineTool();
    const defs = buildTougujiTools(db, config);
    const disposers = [];
    for (const def of defs) {
        const toolObj = defineTool ? defineTool(def) : def;
        const enriched = toolObj && typeof toolObj === 'object'
            ? Object.assign(toolObj, { environment: 'independent', host: 'independent' })
            : toolObj;
        disposers.push(toolsService.register(enriched));
    }
    return disposers;
}
//# sourceMappingURL=tools.js.map