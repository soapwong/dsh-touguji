import { registerTougujiCommand } from './command.js';
import { TougujiDB } from './db.js';
import { registerTougujiTools } from './tools.js';
import { registerTougujiWebRoutes, } from './web-routes.js';
export const name = 'dsh-touguji';
export const inject = ['tools', 'systemPrompt'];
const DEFAULT_SYSTEM_PROMPT_TEXT = [
    '【投股基 (dsh-touguji) 本地投资账本指引】',
    '1. 所有账本数据、交易流水、截图归档与复盘笔记均严格保存在用户本地 SQLite 与归档目录，绝不上传至第三方服务。',
    '2. 当用户发送投资截图（持仓快照、成交单、当日盈亏、分红、基金详情）时，请主动提取其中结构化数据并调用 `touguji_import_screenshot` 进行自动分类与归档。',
    '3. 当用户提供本地已归档截图路径（如 `~/.dsh/touguji/imports/screenshots/...`）时，请先读取该图片，再调用 `touguji_import_screenshot(file_path=..., holdings/transactions/daily_pnl=...)` 增量合并写入已有批次。',
    '4. 当用户上传或粘贴 CSV/TSV/JSON 账单时，请调用 `touguji_import_file`（自动识别编码与平台并幂等去重）。',
    '5. 当用户口述当前初始/基准持仓（如“我目前持有茅台 100 股成本 1450”）时，请调用 `touguji_upsert_holdings`。',
    '6. 当用户口述单笔买卖/分红/出入金时，请调用 `touguji_record_tx`。',
    '7. 当用户询问收益概览、收益率（XIRR/TWR）、最大回撤、胜率、月度收益日历或持仓穿透风险时，请分别调用 `touguji_portfolio_summary`、`touguji_pnl_calendar`、`touguji_lookthrough`；需要最新公开行情时调用 `touguji_sync_quotes`。',
    '8. 完成月度/年度/专题复盘后，如用户需要留存结论，请调用 `touguji_save_review` 持久化到本地。',
].join('\n');
function buildFallbackConfigSchema() {
    return {
        type: 'object',
        properties: {
            dataDir: { type: 'string', description: '本地 SQLite 与截图归档目录（默认 ~/.dsh/touguji）' },
            riskFreeRate: { type: 'number', default: 0.02, description: '夏普比率无风险利率（年化小数）' },
            defaultCurrency: { type: 'string', default: 'CNY', description: '默认记账币种' },
            enableQuoteSync: { type: 'boolean', default: true, description: '是否允许同步公开行情/净值' },
            quoteTimeoutMs: { type: 'number', default: 6000, description: '单次行情请求超时毫秒数' },
        },
    };
}
async function createConfigSchema() {
    try {
        const modName = '@deepseek-ai/schemastery';
        const mod = (await import(modName));
        const Schema = mod?.Schema ?? mod?.default;
        if (Schema && typeof Schema.object === 'function') {
            return Schema.object({
                dataDir: Schema.string().description('本地 SQLite 与截图归档目录（默认 ~/.dsh/touguji）'),
                riskFreeRate: Schema.number().default(0.02).description('夏普比率无风险利率（年化小数）'),
                defaultCurrency: Schema.string().default('CNY').description('默认记账币种'),
                enableQuoteSync: Schema.boolean().default(true).description('是否允许同步公开行情/净值'),
                quoteTimeoutMs: Schema.number().default(6000).description('单次行情请求超时毫秒数'),
            });
        }
    }
    catch {
        // @deepseek-ai/schemastery is optional in standalone test environments.
    }
    return buildFallbackConfigSchema();
}
export const Config = await createConfigSchema();
function runDisposer(disposer) {
    if (typeof disposer === 'function') {
        try {
            disposer();
        }
        catch {
            // Ignore cleanup errors during shutdown.
        }
    }
}
function attachSystemPrompt(promptService, disposers) {
    if (!promptService)
        return;
    const spec = {
        name: 'dsh-touguji',
        text: DEFAULT_SYSTEM_PROMPT_TEXT,
        order: 80,
    };
    if (typeof promptService.section === 'function') {
        disposers.push(promptService.section(spec));
    }
    else if (typeof promptService.register === 'function') {
        disposers.push(promptService.register(spec));
    }
    else if (typeof promptService.add === 'function') {
        disposers.push(promptService.add(spec));
    }
}
export function apply(ctx, config = {}) {
    const db = new TougujiDB(config.dataDir);
    const disposers = [];
    let webRoutesAttached = false;
    let commandAttached = false;
    const safeGet = (target, serviceName) => {
        try {
            const value = target.get?.(serviceName);
            return value !== undefined ? value : undefined;
        }
        catch {
            return undefined;
        }
    };
    const getConnection = () => {
        const conn = safeGet(ctx, 'connection');
        return conn && typeof conn === 'object' ? conn : undefined;
    };
    const getAgents = () => {
        const agents = safeGet(ctx, 'agents');
        return agents && typeof agents === 'object' ? agents : undefined;
    };
    const attachWebRoutes = (server, target) => {
        if (webRoutesAttached || !server || typeof server.register !== 'function')
            return;
        webRoutesAttached = true;
        const handles = registerTougujiWebRoutes(server, getConnection, db, config, getAgents);
        if (typeof target.effect === 'function') {
            target.effect(() => () => {
                for (const d of handles)
                    runDisposer(d);
                webRoutesAttached = false;
            }, 'dsh-touguji: web routes');
        }
        else {
            disposers.push(...handles);
        }
    };
    const attachCommand = (commands) => {
        if (commandAttached || !commands || typeof commands.register !== 'function')
            return;
        commandAttached = true;
        disposers.push(registerTougujiCommand(commands, db, config));
    };
    // Register tools (supports optional @deepseek-ai/dsh-tools defineTool)
    const toolsService = safeGet(ctx, 'tools') ?? ctx.tools;
    if (toolsService && typeof toolsService.register === 'function') {
        void registerTougujiTools(toolsService, db, config)
            .then((handles) => {
            disposers.push(...handles);
        })
            .catch(() => {
            // Keep plugin alive even if optional tool registration fails.
        });
    }
    // Register system prompt guidance
    const promptService = safeGet(ctx, 'systemPrompt') ?? ctx.systemPrompt;
    attachSystemPrompt(promptService, disposers);
    // Attach /touguji command safely without accessing uninjected ctx properties
    const existingCommands = safeGet(ctx, 'commands');
    if (existingCommands) {
        attachCommand(existingCommands);
    }
    else if (typeof ctx.inject === 'function') {
        disposers.push(ctx.inject(['commands'], (scoped) => {
            attachCommand(safeGet(scoped, 'commands'));
        }));
    }
    // Attach authenticated web routes safely without accessing uninjected ctx properties
    const tryBindWebServer = (target) => {
        const srv = safeGet(target, 'webServer') ??
            safeGet(target, 'httpServer');
        if (srv)
            attachWebRoutes(srv, target);
    };
    tryBindWebServer(ctx);
    if (!webRoutesAttached && typeof ctx.inject === 'function') {
        disposers.push(ctx.inject(['webServer'], (scoped) => {
            tryBindWebServer(scoped);
        }));
    }
    ctx.on?.('internal/service', () => {
        if (!webRoutesAttached)
            tryBindWebServer(ctx);
        if (!commandAttached) {
            const cmd = safeGet(ctx, 'commands');
            if (cmd)
                attachCommand(cmd);
        }
    });
    ctx.on?.('dispose', () => {
        for (const d of disposers) {
            runDisposer(d);
        }
        disposers.length = 0;
        db.close();
    });
    return { db };
}
export { TougujiDB } from './db.js';
export { buildTougujiTools, registerTougujiTools } from './tools.js';
export { handleTougujiCommand, registerTougujiCommand } from './command.js';
export { authenticatedWebRoutes, registerTougujiWebRoutes } from './web-routes.js';
export * from './types.js';
//# sourceMappingURL=index.js.map