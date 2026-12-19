import { buildCalendarMonth } from './analytics/calendar.js';
import { computePortfolioSummary } from './analytics/engine.js';
import { computeLookthrough } from './analytics/lookthrough.js';
import { SCREENSHOT_CATEGORY_LABELS } from './classifier.js';
function fmtMoney(n) {
    const sign = n > 0 ? '+' : '';
    return `${sign}${n.toFixed(2)}`;
}
function fmtPct(n) {
    if (n === null || !Number.isFinite(n))
        return '—';
    const sign = n > 0 ? '+' : '';
    return `${sign}${n.toFixed(2)}%`;
}
function currentMonthString() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}
export function buildHelpText() {
    return [
        '投股基 (dsh-touguji) 命令指南 — 所有数据仅保存在本地：',
        '- /touguji 总览          查看组合总资产、盈亏、XIRR/TWR/最大回撤与前五持仓',
        '- /touguji 日历 [YYYY-MM] 查看月度收益日历（红涨绿跌）',
        '- /touguji 穿透          查看底层股票/行业穿透暴露与集中度风险提示',
        '- /touguji 导入          查看 CSV / TSV / JSON 账单导入方式',
        '- /touguji 截图          查看截图自动分类归档状态与使用方式',
        '- /touguji 复盘          查看近期 AI 复盘笔记与触发复盘说明',
        '',
        '你也可以直接打开右侧边栏「投股基」面板进行可视化操作、拖拽截图或粘贴账单。',
    ].join('\n');
}
export function handleTougujiCommand(rawInput, db, config) {
    const trimmed = rawInput.trim();
    const [subRaw = '总览', arg1] = trimmed ? trimmed.split(/\s+/) : ['总览'];
    const sub = subRaw.toLowerCase();
    if (sub === 'help' || sub === '帮助' || sub === '-h' || sub === '--help') {
        return buildHelpText();
    }
    if (sub === '导入' || sub === 'import') {
        return [
            '账单导入方式（自动检测 UTF-8 / GB18030 与券商平台，幂等去重）：',
            '1. 在右侧「投股基 → 导入」面板粘贴 CSV / TSV / JSON 或选择文件。',
            '2. 直接在对话中粘贴交易流水或提供本地文件路径，Agent 会调用 `touguji_import_file`。',
            '3. 单笔交易可直接口述（如「今天 10.5 元买入 510300 1000 股，手续费 5 元」），Agent 会调用 `touguji_record_tx`。',
        ].join('\n');
    }
    if (sub === '截图' || sub === 'screenshot') {
        const batches = db.listImportBatches({ source_type: 'screenshot' });
        const counts = new Map();
        for (const b of batches) {
            const cat = b.category ?? 'other';
            counts.set(cat, (counts.get(cat) ?? 0) + 1);
        }
        const breakdown = counts.size === 0
            ? '暂无归档截图'
            : Array.from(counts.entries())
                .map(([cat, count]) => `${SCREENSHOT_CATEGORY_LABELS[cat] ?? cat}: ${count} 张`)
                .join('，');
        return [
            `截图自动分类归档（共 ${batches.length} 张）：${breakdown}`,
            `归档目录：${db.getScreenshotsDir()}`,
            '',
            '使用方式：',
            '- 在右侧「投股基 → 导入」面板支持 Ctrl+V 粘贴 / 拖拽 / 选图上传。',
            '- 在对话中直接发送投资截图，Agent 会识别内容并调用 `touguji_import_screenshot` 归档与入库。',
        ].join('\n');
    }
    if (sub === '日历' || sub === 'calendar') {
        const month = arg1 && /^\d{4}-\d{2}$/.test(arg1) ? arg1 : currentMonthString();
        const summary = computePortfolioSummary({
            accounts: db.listAccounts(),
            assets: db.listAssets(),
            transactions: db.listTransactions(),
            snapshots: db.listSnapshots(),
            navCache: db.getNavCacheMap(),
            riskFreeRate: config.riskFreeRate,
        });
        const cal = buildCalendarMonth({
            month,
            snapshots: db.listSnapshots(),
            transactions: db.listTransactions(),
            equityCurve: summary.equity_curve,
        });
        const lines = [
            `收益日历 (${cal.month})`,
            `月度累计盈亏：${fmtMoney(cal.total_pnl)}`,
            `盈利 ${cal.positive_days} 天 | 亏损 ${cal.negative_days} 天 | 持平 ${cal.flat_days} 天`,
        ];
        if (cal.best_day) {
            lines.push(`最佳交易日：${cal.best_day.date} (${fmtMoney(cal.best_day.daily_pnl)})`);
        }
        if (cal.worst_day) {
            lines.push(`最差交易日：${cal.worst_day.date} (${fmtMoney(cal.worst_day.daily_pnl)})`);
        }
        return lines.join('\n');
    }
    if (sub === '穿透' || sub === 'lookthrough') {
        const summary = computePortfolioSummary({
            accounts: db.listAccounts(),
            assets: db.listAssets(),
            transactions: db.listTransactions(),
            snapshots: db.listSnapshots(),
            navCache: db.getNavCacheMap(),
            riskFreeRate: config.riskFreeRate,
        });
        const report = computeLookthrough({
            summary,
            fundHoldings: db.listFundHoldings(),
        });
        const lines = [
            `持仓穿透分析 (截至 ${report.as_of})`,
            `股债现金比例：股票 ${report.equity_pct.toFixed(1)}% / 债券 ${report.bond_pct.toFixed(1)}% / 现金 ${report.cash_pct.toFixed(1)}% / 其他 ${report.other_pct.toFixed(1)}%`,
            `集中度：CR5 ${report.cr5_pct.toFixed(1)}% | CR10 ${report.cr10_pct.toFixed(1)}%`,
        ];
        if (report.top_stocks.length > 0) {
            lines.push('前五大底层股票：');
            for (const s of report.top_stocks.slice(0, 5)) {
                lines.push(`  - ${s.name} (${s.symbol})：${s.weight_pct.toFixed(1)}% [${s.sector}]`);
            }
        }
        if (report.warnings.length > 0) {
            lines.push('风险提示：');
            for (const w of report.warnings) {
                lines.push(`  - ${w}`);
            }
        }
        return lines.join('\n');
    }
    if (sub === '复盘' || sub === 'review') {
        const notes = db.listReviewNotes();
        if (notes.length === 0) {
            return '暂无保存的复盘笔记。你可以在对话中说「帮我做本月投资复盘」，Agent 会结合本地持仓与收益日历生成并调用 `touguji_save_review` 保存。';
        }
        const latest = notes.slice(0, 3);
        const lines = [`近期复盘笔记（共 ${notes.length} 篇）：`];
        for (const n of latest) {
            lines.push(`- [${n.period}] ${n.title}（${n.created_at.slice(0, 10)}）`);
        }
        return lines.join('\n');
    }
    // Default: 总览 / summary
    const summary = computePortfolioSummary({
        accounts: db.listAccounts(),
        assets: db.listAssets(),
        transactions: db.listTransactions(),
        snapshots: db.listSnapshots(),
        navCache: db.getNavCacheMap(),
        riskFreeRate: config.riskFreeRate,
    });
    const lines = [
        `投股基组合总览 (截至 ${summary.as_of})`,
        `总资产：${summary.total_assets.toFixed(2)} | 现金：${summary.cash_balance.toFixed(2)}`,
        `总盈亏：${fmtMoney(summary.total_pnl)} (${fmtPct(summary.total_return_pct)}) | 当日盈亏：${fmtMoney(summary.daily_pnl)}`,
        `XIRR：${fmtPct(summary.metrics.xirr_pct)} | TWR：${fmtPct(summary.metrics.twr_pct)} | 最大回撤：${fmtPct(summary.metrics.max_drawdown_pct)} | 胜率：${fmtPct(summary.metrics.win_rate_pct)}`,
        `当前持仓：${summary.positions.length} 只 | 已清仓归档：${summary.closed_positions.length} 只`,
    ];
    if (summary.positions.length > 0) {
        lines.push('前五大持仓：');
        for (const p of summary.positions.slice(0, 5)) {
            lines.push(`  - ${p.name} (${p.symbol}) 市值 ${p.market_value.toFixed(2)} | 盈亏 ${fmtMoney(p.unrealized_pnl)} (${fmtPct(p.unrealized_pnl_pct)}) | 占比 ${p.weight_pct.toFixed(1)}%`);
        }
    }
    else {
        lines.push('提示：当前尚无持仓数据，输入 `/touguji 导入` 或 `/touguji 截图` 开始建账。');
    }
    return lines.join('\n');
}
export function registerTougujiCommand(commandsService, db, config) {
    const handler = (...handlerArgs) => {
        const first = handlerArgs[0];
        let raw = '';
        if (typeof first === 'string') {
            raw = first;
        }
        else if (first && typeof first === 'object') {
            const obj = first;
            if (typeof obj.args === 'string')
                raw = obj.args;
            else if (Array.isArray(obj.args))
                raw = obj.args.join(' ');
            else if (typeof obj.input === 'string')
                raw = obj.input;
            else if (typeof obj.raw === 'string')
                raw = obj.raw;
        }
        return handleTougujiCommand(raw, db, config);
    };
    return commandsService.register({
        name: 'touguji',
        description: '投股基本地投资账本：/touguji [总览|日历|穿透|导入|截图|复盘]',
        handler,
        execute: handler,
    });
}
//# sourceMappingURL=command.js.map