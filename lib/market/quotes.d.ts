/**
 * 投股基 (dsh-touguji) — 免费公开行情同步适配器
 * 场外基金：天天基金 JSONP 接口
 * A股 / ETF / 可转债：腾讯财经行情接口
 */
import type { AssetType, NavCacheEntry } from '../types.js';
export interface SyncQuoteSymbol {
    symbol: string;
    asset_type: AssetType;
}
export interface SyncQuotesOptions {
    timeoutMs?: number;
    fetchImpl?: typeof fetch;
}
export interface SyncQuotesResult {
    updated: NavCacheEntry[];
    failed: Array<{
        symbol: string;
        reason: string;
    }>;
}
export declare function syncQuotes(symbols: SyncQuoteSymbol[], options?: SyncQuotesOptions): Promise<SyncQuotesResult>;
