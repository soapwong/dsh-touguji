/**
 * 投股基 (dsh-touguji) — 资产分类、代码归一化、板块推断与截图分类
 */
import type { AssetType, FundCategory, Market, ScreenshotCategory } from './types.js';
export interface ClassificationResult {
    symbol: string;
    asset_type: AssetType;
    market: Market;
    category?: FundCategory | string;
    sector?: string;
    currency: string;
}
export declare const SCREENSHOT_CATEGORY_LABELS: Record<ScreenshotCategory, string>;
/**
 * 归一化证券/基金代码：
 * - 去除首尾空白并转大写
 * - A股/场内ETF/可转债剥离 SH/SZ/BJ 前后缀，统一保留 6 位数字
 * - 港股统一为 5 位补零 + `.HK`（如 `00700.HK`）
 * - 现金统一为 `CASH`
 * - 美股 ticker 保留大写字母/点号（如 `AAPL`, `BRK.B`）
 */
export declare function normalizeSymbol(raw: string): string;
/**
 * 推断基金细分类型
 */
export declare function inferFundCategory(name: string): FundCategory;
/**
 * 基于名称和资产类型进行轻量级行业/板块推断
 */
export declare function inferSector(name?: string, assetType?: AssetType): string;
/**
 * 分类资产代码与名称，返回标准化代码、资产类型、市场、细分类别、板块及币种
 */
export declare function classifyAsset(symbol: string, name?: string): ClassificationResult;
/**
 * 分类用户上传的截图（持仓快照 / 成交回执 / 每日盈亏 / 分红派息 / 基金详情 / 其他）
 */
export declare function classifyScreenshot(hintText?: string, filename?: string, structured?: {
    hasHoldings?: boolean;
    hasTransactions?: boolean;
    hasDailyPnl?: boolean;
}): ScreenshotCategory;
